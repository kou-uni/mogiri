<picture><source media="(prefers-color-scheme: dark)" srcset="brand/logo-on-dark.svg"><img src="brand/logo-on-light.svg" alt="mogiri" width="320"></picture>

紹介ページ：https://kou-uni.github.io/mogiri/

# mogiri（もぎり）

**オンラインの会に、半券を。**

会を開く人は、URL を1回貼るだけ。来た人は指で券をもぎって入り、手元に残った半券からお礼のスタンプを押す。もぎった半分は、会場の画面に積もっていく。

![10人の会の、会場の画面。もぎった半券が並び、お礼のスタンプが押されている（会の名前と参加者は見本）](docs/kaijo.jpg)

*Ticket stubs for online gatherings. The host posts one URL. Guests tear a ticket to enter — no sign-up, no name — and tap thank-you stamps on the half they keep. Every torn half lands on the host's screen, live. Runs on Cloudflare Workers + Durable Objects. MIT. The UI is in Japanese for now.*

## なぜ作ったか

コミュニティで勉強会を開いた人に報いる仕組みは、申請と承認が重くて続かないことが多い。mogiri には、申請も承認もない。助かった人が、その場で1回押す。それが記録になる。

- **数えるのは人数。** 何回押しても画面がにぎやかになるだけで、記録は1人分
- **開いた本人は押せない。** 順位も換金もない
- **誰も押さなかった会は、そのことを誰にも見せない**
- **半券を持つ人は、次の会を開ける。** どの会から生まれた会かが残る

## 動かす

要るもの：Node.js 22 以上、Python 3、（公開するなら）Cloudflare のアカウント。無料プランで動く。

```sh
cd app
python3 web/make-stage.py && python3 web/make-page.py && python3 build.py   # dist/ を作る
echo 'ISSUE_KEY="好きな文字列"' > .dev.vars                                  # 会を発行するための鍵
npx wrangler dev
```

`http://localhost:8787/#hakko=好きな文字列` を開くと、会を発行できる。

試験は `node test/server.mjs http://localhost:8787 好きな文字列`。

### 自分の Cloudflare に置く

```sh
cd app
npx wrangler deploy
openssl rand -hex 12 | tr -d '\n' > .issue-key && npx wrangler secret put ISSUE_KEY < .issue-key
```

`https://<置いた先>/#hakko=<.issue-key の中身>` が発行用のリンクになる。会を開く人だけに渡す。鍵を替えると、前のリンクは使えなくなる。

無料プランの上限（1日10万回）を超えると、その日は止まる。上限はアカウント全体で共有なので、ほかに大事なものを動かしているなら、アカウントを分けるのがよい。

## 中身

| 場所 | 役目 |
|---|---|
| `app/src/worker.js` | サーバ。会1つに部屋1つ（Durable Object）。入場の締め、人数、翌朝8時の締めくくり |
| `app/web/` | 画面。`stage.js` と `page.html` は `ticket/` から `make-*.py` で作る |
| `ticket/` | 券の絵、もぎる動き、スタンプ、効果音。`python3 ticket/build.py` で、1枚で動く見本（`ticket/index.html`）ができる |
| `lp/` | 紹介ページ。券を何度でももぎれる。元を直したら `python3 lp/build.py` |
| `brand/` | ロゴとアイコン。`python3 brand/build.py` で作り直せる |

絵と、盤を擦る音は、すべてコードで描いて鳴らしている。録音の素材を使うのは、人の声が入る3つの音だけ（[出どころと権利](ticket/koe/README.md)）。

### 紹介ページの分け方

`lp/js/` は役目ごとに1ファイル。`gate.js`（もぎる券）、`hall.js`（会場の見本）、`sound.js`（音）、`page.js`（ページの残り）、`analytics.js`（計測）。画面の部品は、起きたことを `mogiri` という名前のイベントで知らせるだけで、計測のことは知らない。`analytics.js` を外しても、ほかは動く。

### 計測（使わなくてもよい）

Google アナリティクスの測定 ID は、このリポジトリに入れていない。公開するときに差し込む。

```sh
SITE=https://example.com/ GA_ID=G-XXXXXXX python3 lp/build.py --public <出す先>
```

- 指定したホスト名で開いたときだけ動く。複製したサイトの数字は混ざらない
- 送るのは、もぎった・スタンプを押した・音を切り替えた、などの動きの名前だけ。入力した題名は送らない。URL の余計な値は、タグを読み込む前に消す
- 計測していることは、ページの下に書いて見せる
- 紹介ページだけの話で、アプリ本体（`app/`）には計測を入れていない

## 決まりごと

- 入場は、始まる30分前から3時間後まで。会を開いた人は1時間ずつ、12時間後まで延ばせる
- 入った人は、翌朝8時（日本時間）に締まるまでお礼を押せる
- 1つの会は99人まで。のべ人数に上限はない
- 保存するのは、題名、開く人の名前、日時、もぎり跡、押したスタンプ。参加者の名前と連絡先は集めない。端末の番号はハッシュにして持つ
- 数えるのは端末ごとに1人。別の端末やシークレット画面からの水増しは防げない。だから、お金や順位を結びつけない

### 記録の形

1人分は74文字（37バイト）。前の64文字がもぎり跡（64点、1点4ビット）、後ろの10文字が5種のスタンプの回数（各1バイト）。並びは入った順。

絵は、この記録と、会の番号と、何人目かだけから決まる。同じ記録からは、誰が開いても同じ山が描ける。いずれブロックチェーンに刻むときの前提にしている。

## これから

- 記録をブロックチェーンに刻む（まだ何も書いていない）
- ウォレットを持つ人は、会のあとの署名1回で半券に印字できるようにする。持たない人の体験は変えない

## ライセンス

[MIT](LICENSE)。画面の書体は Google Fonts から読み込んでいて、このリポジトリには含まない。
