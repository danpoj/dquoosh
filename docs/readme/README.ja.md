<p align="center">
  <img src="../../public/opengraph.png" alt="dquoosh — 画像をもっと小さく！" width="600" />
</p>

<p align="center">
  <a href="../../README.md">English</a> ·
  <a href="README.ko.md">한국어</a> ·
  <strong>日本語</strong> ·
  <a href="README.zh-CN.md">简体中文</a> ·
  <a href="README.zh-TW.md">繁體中文</a> ·
  <a href="README.es.md">Español</a> ·
  <a href="README.fr.md">Français</a> ·
  <a href="README.de.md">Deutsch</a>
</p>

<a href="https://dquoosh.danpoj.site/" target="_blank" rel="noopener noreferrer"><strong>dquoosh</strong></a> はブラウザで動作する画像圧縮ツールです。見た目の鮮明さを保ったまま画像ファイルを小さくします。すべての処理はお使いのデバイス内で行われ、画像がどこかにアップロードされることはありません。

### Squoosh に複数画像対応をプラス

dquoosh は <a href="https://github.com/googlechromelabs/squoosh" target="_blank" rel="noopener noreferrer">Squoosh</a> と同じコーデックを使って作られています。Squoosh でできることはすべてでき、**さらに 1 枚ずつではなく、複数の画像をまとめて開いて、編集して、書き出せます**。

### Squoosh のすべての機能

- **形式**: MozJPEG、WebP、AVIF、JPEG XL、OxiPNG、PNG、QOI、または元のまま
- **コーデック設定**: 品質、ロスレスモード、クロマサブサンプリング、圧縮レベル／速度、各コーデックの詳細な調整項目
- **リサイズ**: Lanczos3、Mitchell、Catmull-Rom、Triangle、hqx（ピクセルアート）、Magic Kernel 系に対応。縦横比の維持、フィット方法、アルファ乗算、リニア RGB も選択可能
- **ライブプレビュー**: 設定を調整しながら、圧縮結果とファイルサイズの変化を確認
- **完全ローカル**: エンコードとデコードはすべて Web Worker 内で WebAssembly コーデックにより実行

### さらに: 複数画像の編集

- **複数の画像をまとめて追加** — 複数のファイルをドロップまたは選択でき、後からいつでも追加できます
- **画像ごとの設定** — 画像ごとに形式、リサイズ、コーデック設定を保持します
- **すべてに適用** — ワンクリックで 1 枚の設定を他のすべての画像にコピーします（リサイズ寸法は各画像の縦横比に合わせて調整されます）
- **ZIP でまとめてダウンロード** — すべての画像を圧縮し、1 つの ZIP ファイルにまとめて保存します

## クレジット

画像コーデックは <a href="https://github.com/jamsinclair/jSquash" target="_blank" rel="noopener noreferrer">jSquash</a> が提供しています。jSquash は <a href="https://github.com/googlechromelabs/squoosh" target="_blank" rel="noopener noreferrer">Squoosh</a> の WebAssembly コーデックをパッケージ化したものです。

## ライセンス

[MIT](../../LICENSE)
