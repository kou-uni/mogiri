// 半券のサーバ。会を1つ発行すると、その会だけの部屋（Kai）が1つできる。
// 部屋が、入場の締め・人数・スタンプ・翌朝の締めくくりを全部受け持つ。
import { DurableObject } from 'cloudflare:workers';

const H = 3600e3, DAY = 24 * H, JST = 9 * H;
const MAX_PEOPLE = 99, MAX_TAPS = 99, MAX_KIDS = 20;
const MAX_OG = 400e3;
const ID = /^[a-z2-9]{10}$/;

// 1人分の記録は74文字（37バイト）。もぎり跡 64点×4ビット ＋ 5種のスタンプの回数 各1バイト。
// 絵は、この記録と「会の番号・何人目か」だけから組み直せる（web/pile.js と同じ決まり）
const step = v => Math.round((v + 1) * 7.5), level = v => Math.round((step(v) / 7.5 - 1) * 100) / 100;
const count = taps => [0, 1, 2, 3, 4].map(k => taps.filter(t => t === k).length);
const line = p => p.edge.map(v => step(v).toString(16)).join('') + count(p.taps).map(n => n.toString(16).padStart(2, '0')).join('');

const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
const sha = async s => hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));
const secret = () => hex(crypto.getRandomValues(new Uint8Array(16)));
const newId = () => [...crypto.getRandomValues(new Uint8Array(10))].map(b => 'abcdefghijkmnpqrstuvwxyz23456789'[b & 31]).join('');
const clean = (s, n) => typeof s !== 'string' ? '' : [...s.normalize('NFC').replace(/[\p{Cc}\u200e\u200f\u202a-\u202e\u2066-\u2069]/gu, ' ').replace(/\s+/g, ' ').trim()].slice(0, n).join('');
// 翌朝8時（日本時間）。入場の締めから4時間はあける
const dawnOf = gate => { let t = Math.floor((gate + JST) / DAY) * DAY - JST + 8 * H; while (t < gate + 4 * H) t += DAY; return t; };

export class Kai extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong'));
    ctx.blockConcurrencyWhile(async () => {
      this.k = await ctx.storage.get('kai');
      this.P = new Map([...await ctx.storage.list({ prefix: 'p:' })].map(([a, v]) => [a.slice(2), v]));
    });
  }
  // 外に見せてよい中身。人数は、締めくくったあとだけ
  pub() {
    const { tok, ...k } = this.k;
    return { ...k, share: !!k.share, kids: k.kids.map(({ title, host }) => ({ title, host })), people: k.closed ? this.P.size : null, full: this.P.size >= MAX_PEOPLE, now: Date.now() };
  }
  lines() { return [...this.P.values()].sort((a, b) => a.no - b.no).map(line); }
  // 主催者が、集めた半券をあとから受け取る
  async record(token) {
    if (!this.k) return null;
    return await sha(token) === this.k.tok && { k: this.pub(), st: this.lines() };
  }
  // 外の人に見せる中身。会の番号も、つながりも渡さない。半券と数字は、締めくくったあとだけ
  see() {
    if (!this.k?.share) return null;
    const { d, title, host, at, closed, show, ogv } = this.k;
    return { see: true, d, title, host, at, closed, show, ogv: ogv || 0, st: closed ? this.lines() : [] };
  }
  async setShare(token, on) {
    if (!this.k) return null;
    if (await sha(token) !== this.k.tok) return false;
    this.k.share = on; this.k.show ||= newId();
    await this.ctx.storage.put('kai', this.k);
    this.tell({ t: 'k', k: this.pub() });
    return this.pub();
  }
  // 見せるページの番号 → 会の番号。入場できる番号を外に出さないための、別の部屋
  async point(id) { if (id) await this.ctx.storage.put('ref', id); else await this.ctx.storage.deleteAll(); }
  async ref() { return await this.ctx.storage.get('ref') || null; }
  async setOg(token, jpg) {
    if (!this.k) return null;
    if (await sha(token) !== this.k.tok) return false;
    this.k.ogv = (this.k.ogv || 0) + 1;
    await this.ctx.storage.put({ og: jpg, kai: this.k });
    return { ogv: this.k.ogv };
  }
  async og() { return this.k?.share ? { d: this.k.d, jpg: await this.ctx.storage.get('og') || null } : null; }
  async create(k, token) {
    if (this.k) return false;
    const gate = k.at + 3 * H;
    this.k = { ...k, open: k.at - H / 2, gate, dawn: this.env.DAWN_MS ? Date.now() + Number(this.env.DAWN_MS) : dawnOf(gate), closed: false, kids: [], tok: await sha(token) };
    await this.ctx.storage.put('kai', this.k);
    await this.ctx.storage.setAlarm(this.k.dawn);
    return true;
  }
  info() { return this.k ? this.pub() : null; }
  // この会の半券を持っている人と、この会を開いた人は、次の会を発行できる
  async holds(me, tok) {
    if (!this.k || this.k.kids.length >= MAX_KIDS) return false;
    if (typeof tok === 'string' && await sha(tok) === this.k.tok) return true;
    if (typeof me !== 'string' || !/^[0-9a-f]{32}$/.test(me)) return false;
    return this.P.has(await sha(this.k.id + me));
  }
  async addKid(kid) {
    if (!this.k || this.k.kids.length >= MAX_KIDS) return;
    this.k.kids.push(kid);
    await this.ctx.storage.put('kai', this.k);
    this.tell({ t: 'k', k: this.pub() });
  }
  async dropKid(id) {
    if (!this.k) return;
    this.k.kids = this.k.kids.filter(x => x.id !== id);
    await this.ctx.storage.put('kai', this.k);
  }
  async remove(token) {
    if (!this.k) return null;
    if (await sha(token) !== this.k.tok) return false;
    const up = this.k.up?.id || '', show = this.k.show || '';
    this.tell({ t: 'gone' });
    for (const w of this.ctx.getWebSockets()) w.close(1000, 'gone');
    this.k = undefined; this.P.clear();
    await this.ctx.storage.deleteAlarm();
    await this.ctx.storage.deleteAll();
    return { up, show };
  }
  async alarm() {
    if (!this.k || this.k.closed) return;
    if (Date.now() < this.k.dawn) return this.ctx.storage.setAlarm(this.k.dawn);
    this.k.closed = true;
    await this.ctx.storage.put('kai', this.k);
    this.tell({ t: 'k', k: this.pub() });
  }
  tell(m, role) {
    const s = JSON.stringify(m);
    for (const w of this.ctx.getWebSockets()) {
      const a = w.deserializeAttachment();
      if (a?.r && (!role || a.r === role)) try { w.send(s); } catch { }
    }
  }
  fetch() {
    if (!this.k) return new Response('not found', { status: 404 });
    const [a, b] = Object.values(new WebSocketPair());
    this.ctx.acceptWebSocket(b);
    return new Response(null, { status: 101, webSocket: a });
  }
  async webSocketMessage(ws, raw) {
    if (typeof raw !== 'string' || raw.length > 4000) return ws.close(1009, 'too big');
    let m; try { m = JSON.parse(raw); } catch { return; }
    if (!this.k || !m || typeof m !== 'object') return;
    const a = ws.deserializeAttachment() || {}, say = x => ws.send(JSON.stringify(x)), now = Date.now();
    if (m.t === 'hi') {
      if (typeof m.host === 'string' && await sha(m.host) === this.k.tok) {
        ws.serializeAttachment({ r: 'h' });
        return say({ t: 'host', k: this.pub(), stubs: [...this.P.values()] });
      }
      if (typeof m.me !== 'string' || !/^[0-9a-f]{32}$/.test(m.me)) return ws.close(1008, 'who');
      const h = await sha(this.k.id + m.me);
      ws.serializeAttachment({ r: 'p', h });
      return say({ t: 'me', k: this.pub(), mine: this.P.get(h) || null });
    }
    if (a.r === 'p' && m.t === 'put') return this.put(a.h, m, say, now);
    if (a.r === 'h' && !this.k.closed && (m.t === 'more' || m.t === 'open')) {
      if (m.t === 'open') { if (now < this.k.open) this.k.open = now; }
      else {
        const g = Math.max(this.k.gate, now) + H;
        if (g > this.k.at + 12 * H) return;
        this.k.gate = g; this.k.dawn = dawnOf(g);
        await this.ctx.storage.setAlarm(this.k.dawn);
      }
      await this.ctx.storage.put('kai', this.k);
      this.tell({ t: 'k', k: this.pub() });
    }
  }
  // 手元の半券を丸ごと受け取る。何度届いても1人は1枚
  async put(h, m, say, now) {
    const k = this.k, was = this.P.get(h);
    const taps = Array.isArray(m.taps) ? m.taps.slice(0, MAX_TAPS).filter(x => Number.isInteger(x) && x >= 0 && x < 5) : [];
    if (k.closed || (!was && (now < k.open || now >= k.gate))) return say({ t: 'late', k: this.pub() });
    if (was) {
      if (taps.length > was.taps.length) {
        was.taps = taps;
        await this.ctx.storage.put('p:' + h, was);
        this.tell({ t: 'stub', s: was }, 'h');
      }
      return say({ t: 'ok', no: was.no, n: was.taps.length });
    }
    if (this.P.size >= MAX_PEOPLE) return say({ t: 'late', k: this.pub() });
    if (!Array.isArray(m.edge) || m.edge.length !== 64 || !m.edge.every(x => typeof x === 'number' && x >= -1 && x <= 1)) return;
    const s = { no: this.P.size + 1, edge: m.edge.map(level), taps };
    this.P.set(h, s);
    await this.ctx.storage.put('p:' + h, s);
    this.tell({ t: 'stub', s }, 'h');
    say({ t: 'ok', no: s.no, n: s.taps.length });
    if (this.P.size === MAX_PEOPLE) this.tell({ t: 'k', k: this.pub() });
  }
  webSocketClose(ws) { try { ws.close(); } catch { } }
}

const json = (x, status = 200) => new Response(JSON.stringify(x), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' } });
const room = (env, id) => env.KAI.get(env.KAI.idFromName(id), { locationHint: 'apac' });
const when = t => new Intl.DateTimeFormat('ja-JP', { timeZone: 'Asia/Tokyo', month: 'long', day: 'numeric', weekday: 'short', hour: 'numeric', minute: '2-digit' }).format(t);

async function page(req, env, url, k, status = 200) {
  const see = !!k?.see, n = see ? k.st.length : 0;
  const res = await env.ASSETS.fetch(new URL('/index.html', url.origin).href.replace('/index.html', '/'));
  const h = new Headers(res.headers);
  h.set('content-type', 'text/html; charset=utf-8');
  h.set('cache-control', 'no-store'); h.delete('etag');
  h.set('content-security-policy', `default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data: blob:; connect-src 'self' wss://${url.host} ws://${url.host}; base-uri 'none'; form-action 'none'; frame-ancestors 'none'`);
  h.set('referrer-policy', 'same-origin'); h.set('x-robots-tag', 'noindex'); h.set('x-content-type-options', 'nosniff');
  const t = k ? `「${k.title}」の半券` : 'mogiri', d = k ? `${when(k.at)}、${k.host} さんの会。${see ? n > 1 ? `${n}人が集まりました。` : '' : 'もぎって入ってください。'}` : '勉強会で配る半券。もぎって入り、タップでお礼を届けます。';
  const meta = { 'og:title': t, 'og:description': d, 'og:image': `${url.origin}/og/${k?.show && k.ogv ? `s/${k.show}.jpg?v=${k.ogv}` : `${k ? k.d : 0}.jpg`}`, 'og:url': url.origin + url.pathname, 'og:type': 'website', 'og:site_name': '半券' };
  return new HTMLRewriter()
    .on('title', { element(e) { e.setInnerContent(t); } })
    .on('head', { element(e) { for (const [p, c] of Object.entries(meta)) e.append(`<meta property="${p}" content="${c.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')}">`, { html: true }); e.append('<meta name="twitter:card" content="summary_large_image">', { html: true }); } })
    .on('#boot', { element(e) { e.setInnerContent(JSON.stringify(k || null).replace(/</g, '\\u003c'), { html: true }); } })
    .transform(new Response(res.body, { status, headers: h }));
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url), p = url.pathname, ip = req.headers.get('cf-connecting-ip') || 'local';
    if (p.startsWith('/k/')) {
      const id = p.slice(3), k = ID.test(id) ? await room(env, id).info() : null;
      return page(req, env, url, k, k ? 200 : 404);
    }
    if (p.startsWith('/s/')) {
      const s = p.slice(3), id = ID.test(s) ? await room(env, 's:' + s).ref() : null, k = id ? await room(env, id).see() : null;
      return page(req, env, url, k, k ? 200 : 404);
    }
    if (p.startsWith('/og/s/')) {
      const s = p.slice(6).replace('.jpg', ''), id = ID.test(s) ? await room(env, 's:' + s).ref() : null, o = id ? await room(env, id).og() : null;
      if (!o) return new Response('not found', { status: 404 });
      if (!o.jpg) return env.ASSETS.fetch(new URL(`/og/${o.d}.jpg`, url.origin));
      return new Response(o.jpg, { headers: { 'content-type': 'image/jpeg', 'cache-control': 'public, max-age=300', 'x-content-type-options': 'nosniff', 'x-robots-tag': 'noindex' } });
    }
    if (!p.startsWith('/api/')) return env.ASSETS.fetch(req);
    const same = req.headers.get('origin') === url.origin;
    if (p === '/api/kai' && req.method === 'POST') {
      if (!same) return json({ error: 'origin' }, 403);
      if (!(await env.RL_NEW.limit({ key: ip })).success) return json({ error: 'busy' }, 429);
      const raw = await req.text(); if (raw.length > 2000) return json({ error: 'big' }, 413);
      let b; try { b = JSON.parse(raw); } catch { return json({ error: 'json' }, 400); }
      const title = clean(b?.title, 24), host = clean(b?.host, 12), now = Date.now(), past = Number(env.PAST_H || 12) * H;
      if (!title || !host) return json({ error: 'empty' }, 400);
      if (!Number.isInteger(b.d) || b.d < 0 || b.d > 5) return json({ error: 'design' }, 400);
      if (!Number.isFinite(b.at) || b.at < now - past || b.at > now + 370 * DAY) return json({ error: 'time' }, 400);
      // 発行できるのは、発行用リンクを持つ人か、もとの会の半券を持つ人・開いた人だけ。鍵が未設定なら誰も発行できない
      const byKey = !!env.ISSUE_KEY && typeof b.key === 'string' && await sha(b.key) === await sha(env.ISSUE_KEY);
      const byStub = !byKey && typeof b.up === 'string' && ID.test(b.up) && await room(env, b.up).holds(b.me, b.tok);
      if (!byKey && !byStub) return json({ error: 'key' }, 403);
      const id = newId(), token = secret(), show = newId();
      let up = null;
      if (typeof b.up === 'string' && ID.test(b.up)) { const u = await room(env, b.up).info(); if (u) up = { id: b.up, title: u.title, host: u.host }; }
      if (!await room(env, id).create({ id, d: b.d, title, host, at: Math.round(b.at), up, share: b.share === true, show }, token)) return json({ error: 'again' }, 500);
      await room(env, 's:' + show).point(id);
      if (up) await room(env, up.id).addKid({ id, title, host });
      return json({ id, token });
    }
    const m = p.match(/^\/api\/kai\/([a-z2-9]{10})(\/ws|\/record|\/share|\/og)?$/);
    if (!m) return json({ error: 'not found' }, 404);
    if (m[2] && m[2] !== '/ws') {
      // 主催者だけ：集めた半券を受け取る・外に見せるかを決める・リンクの絵を置く
      const tok = (req.headers.get('authorization') || '').replace('Bearer ', ''), k = room(env, m[1]);
      const want = { '/record': 'GET', '/share': 'PUT', '/og': 'PUT' }[m[2]];
      if (req.method !== want) return json({ error: 'method' }, 405);
      if (want === 'PUT' && !same) return json({ error: 'origin' }, 403);
      let r;
      if (m[2] === '/record') r = await k.record(tok);
      else if (m[2] === '/share') { r = await k.setShare(tok, new URL(req.url).searchParams.get('on') === '1'); if (r) await room(env, 's:' + r.show).point(m[1]); }
      else {
        if (Number(req.headers.get('content-length') || 0) > MAX_OG) return json({ error: 'big' }, 413);
        const j = new Uint8Array(await req.arrayBuffer());
        if (j.length > MAX_OG) return json({ error: 'big' }, 413);
        if (!(j[0] === 0xff && j[1] === 0xd8 && j[2] === 0xff)) return json({ error: 'jpeg' }, 400);
        r = await k.setOg(tok, j);
      }
      return r ? json(r) : r === null ? json({ error: 'not found' }, 404) : json({ error: 'token' }, 403);
    }
    if (m[2]) {
      if (req.headers.get('upgrade') !== 'websocket') return json({ error: 'upgrade' }, 426);
      if (!same) return json({ error: 'origin' }, 403);
      if (!(await env.RL_WS.limit({ key: ip })).success) return json({ error: 'busy' }, 429);
      return room(env, m[1]).fetch(req);
    }
    if (req.method === 'GET') { const k = await room(env, m[1]).info(); return k ? json(k) : json({ error: 'not found' }, 404); }
    if (req.method === 'DELETE') {
      if (!same) return json({ error: 'origin' }, 403);
      const r = await room(env, m[1]).remove((req.headers.get('authorization') || '').replace('Bearer ', ''));
      if (r === null) return json({ error: 'not found' }, 404);
      if (!r) return json({ error: 'token' }, 403);
      if (r.up) await room(env, r.up).dropKid(m[1]);
      if (r.show) await room(env, 's:' + r.show).point(null);
      return json({ ok: true });
    }
    return json({ error: 'method' }, 405);
  }
};
