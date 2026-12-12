# 拍がわかる耳トレ

音楽のリズム（拍・小節・拍子・音符・タイ・6/8拍子・メロディ・ハーモニー）を、音の長さから順番に学ぶ教本と、リズムゲームのサイトです。音程編（相対音感）もあります。

公開URL: https://richarfor.github.io/haku-mimitore/

## ページの構成

- `index.html` … トップページ（コースの入口）
- `book/` … リズム編の教本（`index.html` が目次。序章〜第10章と用語集を1章1ページで）
- `games/` … リズム編のゲーム（`index.html` が一覧。ノリ道場・拍子あて・リズムまねっこ・小節工場）
- `pitch/` … 音程編（`index.html` が目次、`book/` が教本、`games/` がゲーム）
- `assets/css/style.css` … 全ページ共通の見た目
- `assets/js/engine.js` … 音を鳴らす仕組みと共通部品
- `assets/js/figures.js` … 教本の図解（SVG）
- `assets/js/book.js` … 教本の目次・デモ・クイズ・用語集
- `assets/js/pulse.js` ほか … 各ゲーム
- `sitemap.xml` … 検索エンジン向けのページ一覧

ビルドの仕組みは不要で、HTMLファイルをそのまま GitHub Pages で公開しています。
