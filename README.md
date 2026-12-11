# 拍がわかる耳トレ

音楽のリズム（拍・小節・拍子・音符・タイ・6/8拍子・メロディ・ハーモニー）を、音の長さから順番に学ぶ教本と、リズムゲームのサイトです。

## ページの構成

- `index.html` … トップページ
- `book/` … 教本（序章〜第10章と用語集。1章1ページ）
- `games/` … ゲーム4種（ノリ道場・拍子あて・リズムまねっこ・小節工場）
- `assets/css/style.css` … 全ページ共通の見た目
- `assets/js/engine.js` … 音を鳴らす仕組みと共通部品
- `assets/js/figures.js` … 教本の図解（SVG）
- `assets/js/book.js` … 教本のデモ・クイズ・用語集
- `assets/js/pulse.js` ほか … 各ゲーム

ビルドの仕組みは不要で、HTMLファイルをそのまま GitHub Pages で公開しています。

公開URL: https://richarfor.github.io/haku-mimitore/
