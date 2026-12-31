# 声の素材と権利

効果音のうち、人の声が入る3つ（`yeah.mp3`・`fresh.mp3`・`hey.mp3`）の作り方と出どころ。盤を擦る音、太鼓、箔の音は `../oto.js` が計算で作っていて、録音は使っていない。

| 音 | 鳴るとき | 使った素材 |
|---|---|---|
| `yeah` | 「変革だ！」を押したとき | yeah・wooh・hooray・hurray |
| `fresh` | もぎれた瞬間 | fresh |
| `hey` | 会場の画面で、10人ごとと満員のとき | hurray・wooh・yeah・hey |

| 素材（`src/`） | 出どころ | 権利 | 確かめ方 |
|---|---|---|---|
| `hooray.wav` | Wikimedia Commons [LL-Q1860 (eng)-Wodencafe-hooray.wav](https://commons.wikimedia.org/wiki/File:LL-Q1860_(eng)-Wodencafe-hooray.wav) | CC0 | 配布元のページで確認 |
| `fresh.wav` | Wikimedia Commons「LL-Q1860 (eng)-Boredcookie-fresh water」の冒頭 | CC0 | 配布元のページで確認 |
| `hurray.wav` | Wikimedia Commons [Clapping hurray.ogg](https://commons.wikimedia.org/wiki/File:Clapping_hurray.ogg)（starlite） | パブリックドメイン | 配布元のページで確認 |
| `yeah.wav` | Freesound 541002（valyri） | CC0 | 入手したときの記録による。配布元の今のページは未確認 |
| `hey.wav` | Freesound 527740（khenshom） | CC0 | 同上 |
| `wooh.wav` | Freesound 852536（CAT-FOX_ALEX） | CC0 | 同上 |

作り直すには `node make.js`（ffmpeg が要る）、そのあと `python3 ../koe.py`。乱数の種を固定してあるので、毎回同じ音になる。
