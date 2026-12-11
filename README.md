<p align="center">
  <img src="public/opengraph.png" alt="dquoosh — Make images smaller!" width="600" />
</p>

<p align="center">
  <strong>English</strong> ·
  <a href="docs/readme/README.ko.md">한국어</a> ·
  <a href="docs/readme/README.ja.md">日本語</a> ·
  <a href="docs/readme/README.zh-CN.md">简体中文</a> ·
  <a href="docs/readme/README.zh-TW.md">繁體中文</a> ·
  <a href="docs/readme/README.es.md">Español</a> ·
  <a href="docs/readme/README.fr.md">Français</a> ·
  <a href="docs/readme/README.de.md">Deutsch</a>
</p>

<a href="https://dquoosh.danpoj.site/" target="_blank" rel="noopener noreferrer"><strong>dquoosh</strong></a> is a browser-based image compressor. It shrinks image files while keeping them looking sharp, and everything runs on your own device — your images are never uploaded anywhere.

### Squoosh, plus multiple images

dquoosh is built on the same codecs as <a href="https://github.com/googlechromelabs/squoosh" target="_blank" rel="noopener noreferrer">Squoosh</a>, so you get everything Squoosh can do — **plus the ability to open, edit, and export many images at once**, instead of one at a time.

### Everything from Squoosh

- **Formats**: MozJPEG, WebP, AVIF, JPEG XL, OxiPNG, PNG, QOI, or keep the original file
- **Codec options**: quality, lossless modes, chroma subsampling, effort/speed, and the advanced tuning knobs for each codec
- **Resize**: Lanczos3, Mitchell, Catmull-Rom, Triangle, hqx (pixel art), and Magic Kernel variants, with aspect-ratio lock, fit method, premultiplied alpha, and linear RGB
- **Live preview**: see the compressed result and its file size change as you adjust settings
- **Fully local**: all encoding and decoding runs in a Web Worker with WebAssembly codecs

### Plus: multi-image editing

- **Add many images at once** — drop or select several files, and add more anytime
- **Per-image settings** — each image keeps its own format, resize, and codec options
- **Apply to all** — copy one image's settings to every other image in a single click (resize dimensions scale to each image's own aspect ratio)
- **Download all as ZIP** — compress every image and save them together in one ZIP file

## Credits

Image codecs are provided by <a href="https://github.com/jamsinclair/jSquash" target="_blank" rel="noopener noreferrer">jSquash</a>, which packages the WebAssembly codecs from <a href="https://github.com/googlechromelabs/squoosh" target="_blank" rel="noopener noreferrer">Squoosh</a>.

## License

[MIT](LICENSE)
