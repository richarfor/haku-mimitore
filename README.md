# 拍が分かる耳トレ

曲を聞いて首や肩でノるとき、口ずさむときのタイミングを整えるための、リズムと音程の基礎を学ぶサイトです。体を動かして覚える「はじめの一歩」、リズム編・音程編の教本とゲーム、発展の総合編、ピアノとドラムの楽器モードがあります。

公開URL: https://richarfor.github.io/haku-mimitore/

## ページの構成

- `index.html` … トップページ（コースの入口）
- `start/` … はじめの一歩（体で1つずつ覚える14ステップ）
- `book/` … リズム編の教本（`index.html` が目次。序章〜第10章と用語集を1章1ページで）
- `games/` … リズム編のゲーム（`index.html` が一覧。ノリ道場・拍子あて・リズムまねっこ・小節工場）
- `pitch/` … 音程編（`index.html` が目次、`book/` が教本、`games/` がゲーム）
- `mix/` … 総合編（発展。`index.html` が目次、`book/` が教本、`games/` がゲーム）
- `play/` … 楽器モード（ピアノ・ドラム）
- `assets/css/style.css` … 全ページ共通の見た目
- `assets/js/engine.js` … 音を鳴らす仕組みと共通部品
- `assets/js/cheat.js` … 要点の早見表（図解）
- `assets/js/figures.js` … 教本の図解（SVG）
- `assets/js/songs.js` … このサイトのオリジナル曲と、曲の一部を鳴らすプレーヤー
- `assets/js/book.js`・`pitchbook.js`・`mixbook.js` … 各教本の目次とデモ
- `assets/js/start.js` … はじめの一歩
- `assets/js/pscore.js`・`dscore.js` … ピアノ譜とドラム譜の描画
- `assets/js/fall.js` … 楽器モード共通（全画面の表示と、レッスン・テンポの選択）
- `assets/js/piano.js`・`drums.js` … ピアノとドラム
- `assets/js/pulse.js` ほか … 各ゲーム
- `sitemap.xml` … 検索エンジン向けのページ一覧

曲は、このサイトのオリジナル曲と、著作権の切れた民謡・クラシックのメロディだけを使っています。

ビルドの仕組みは不要で、HTMLファイルをそのまま GitHub Pages で公開しています。
