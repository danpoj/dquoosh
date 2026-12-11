<p align="center">
  <img src="../../public/opengraph.png" alt="dquoosh — 讓圖片更小！" width="600" />
</p>

<p align="center">
  <a href="../../README.md">English</a> ·
  <a href="README.ko.md">한국어</a> ·
  <a href="README.ja.md">日本語</a> ·
  <a href="README.zh-CN.md">简体中文</a> ·
  <strong>繁體中文</strong> ·
  <a href="README.es.md">Español</a> ·
  <a href="README.fr.md">Français</a> ·
  <a href="README.de.md">Deutsch</a>
</p>

<a href="https://dquoosh.danpoj.site/" target="_blank" rel="noopener noreferrer"><strong>dquoosh</strong></a> 是一款在瀏覽器中執行的圖片壓縮工具。它能在維持畫面清晰的同時縮小圖片檔案大小，所有處理都在你自己的裝置上完成，圖片不會上傳到任何地方。

### Squoosh 的功能，再加上多圖處理

dquoosh 使用與 <a href="https://github.com/googlechromelabs/squoosh" target="_blank" rel="noopener noreferrer">Squoosh</a> 相同的編解碼器打造，因此 Squoosh 做得到的它都做得到，**而且還能一次開啟、編輯和匯出多張圖片**，不必一張一張處理。

### 承襲 Squoosh 的完整功能

- **格式**：MozJPEG、WebP、AVIF、JPEG XL、OxiPNG、PNG、QOI，或保留原檔
- **編解碼器選項**：品質、無失真模式、色度抽樣、壓縮力度/速度，以及各編解碼器的進階調整項目
- **調整尺寸**：支援 Lanczos3、Mitchell、Catmull-Rom、Triangle、hqx（像素藝術）和 Magic Kernel 系列演算法，並提供維持長寬比、符合方式、預乘 Alpha 和線性 RGB 選項
- **即時預覽**：調整設定時立即查看壓縮結果和檔案大小變化
- **完全在本機執行**：所有編碼和解碼都在 Web Worker 中透過 WebAssembly 編解碼器完成

### 額外功能：多圖編輯

- **一次新增多張圖片** — 拖放或選取多個檔案，並可隨時繼續新增
- **各圖片獨立設定** — 每張圖片保有自己的格式、尺寸和編解碼器選項
- **套用到所有圖片** — 按一下即可將某張圖片的設定複製到其他所有圖片（縮放尺寸會依各圖片本身的長寬比調整）
- **打包下載 ZIP** — 壓縮所有圖片，並儲存到同一個 ZIP 檔案中

## 致謝

圖片編解碼器由 <a href="https://github.com/jamsinclair/jSquash" target="_blank" rel="noopener noreferrer">jSquash</a> 提供，它封裝了來自 <a href="https://github.com/googlechromelabs/squoosh" target="_blank" rel="noopener noreferrer">Squoosh</a> 的 WebAssembly 編解碼器。

## 授權條款

[MIT](../../LICENSE)
