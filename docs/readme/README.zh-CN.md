<p align="center">
  <img src="../../public/opengraph.png" alt="dquoosh — 让图片更小！" width="600" />
</p>

<p align="center">
  <a href="../../README.md">English</a> ·
  <a href="README.ko.md">한국어</a> ·
  <a href="README.ja.md">日本語</a> ·
  <strong>简体中文</strong> ·
  <a href="README.zh-TW.md">繁體中文</a> ·
  <a href="README.es.md">Español</a> ·
  <a href="README.fr.md">Français</a> ·
  <a href="README.de.md">Deutsch</a>
</p>

<a href="https://dquoosh.danpoj.site/" target="_blank" rel="noopener noreferrer"><strong>dquoosh</strong></a> 是一款基于浏览器的图片压缩工具。它能在保持画面清晰的同时减小图片文件体积，所有处理都在你自己的设备上完成，图片不会上传到任何地方。

### Squoosh 的功能，再加上多图处理

dquoosh 使用与 <a href="https://github.com/googlechromelabs/squoosh" target="_blank" rel="noopener noreferrer">Squoosh</a> 相同的编解码器构建，因此 Squoosh 能做的它都能做，**而且还能一次打开、编辑和导出多张图片**，不必一张一张处理。

### 继承自 Squoosh 的全部功能

- **格式**：MozJPEG、WebP、AVIF、JPEG XL、OxiPNG、PNG、QOI，或保留原图
- **编解码器选项**：质量、无损模式、色度子采样、压缩力度/速度，以及各编解码器的高级调节项
- **调整尺寸**：支持 Lanczos3、Mitchell、Catmull-Rom、Triangle、hqx（像素画）和 Magic Kernel 系列算法，并提供保持宽高比、适应方式、预乘 Alpha 和线性 RGB 选项
- **实时预览**：调整设置时即时查看压缩结果和文件大小变化
- **完全本地运行**：所有编码和解码都在 Web Worker 中通过 WebAssembly 编解码器完成

### 额外功能：多图编辑

- **一次添加多张图片** — 拖入或选择多个文件，并可随时继续添加
- **单图独立设置** — 每张图片保留自己的格式、尺寸和编解码器选项
- **应用到所有图片** — 一键将某张图片的设置复制到其他所有图片（缩放尺寸会按各图片自身的宽高比调整）
- **打包下载 ZIP** — 压缩所有图片，并保存到一个 ZIP 文件中

## 致谢

图片编解码器由 <a href="https://github.com/jamsinclair/jSquash" target="_blank" rel="noopener noreferrer">jSquash</a> 提供，它封装了来自 <a href="https://github.com/googlechromelabs/squoosh" target="_blank" rel="noopener noreferrer">Squoosh</a> 的 WebAssembly 编解码器。

## 许可证

[MIT](../../LICENSE)
