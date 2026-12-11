<p align="center">
  <img src="../../public/opengraph.png" alt="dquoosh — ¡Haz tus imágenes más pequeñas!" width="600" />
</p>

<p align="center">
  <a href="../../README.md">English</a> ·
  <a href="README.ko.md">한국어</a> ·
  <a href="README.ja.md">日本語</a> ·
  <a href="README.zh-CN.md">简体中文</a> ·
  <a href="README.zh-TW.md">繁體中文</a> ·
  <strong>Español</strong> ·
  <a href="README.fr.md">Français</a> ·
  <a href="README.de.md">Deutsch</a>
</p>

<a href="https://dquoosh.danpoj.site/" target="_blank" rel="noopener noreferrer"><strong>dquoosh</strong></a> es un compresor de imágenes que funciona en el navegador. Reduce el tamaño de los archivos de imagen manteniendo su nitidez, y todo se ejecuta en tu propio dispositivo: tus imágenes nunca se suben a ningún sitio.

### Squoosh, pero con varias imágenes

dquoosh usa los mismos códecs que <a href="https://github.com/googlechromelabs/squoosh" target="_blank" rel="noopener noreferrer">Squoosh</a>, así que tienes todo lo que Squoosh puede hacer, **además de la posibilidad de abrir, editar y exportar muchas imágenes a la vez** en lugar de una por una.

### Todo lo de Squoosh

- **Formatos**: MozJPEG, WebP, AVIF, JPEG XL, OxiPNG, PNG, QOI o conservar el archivo original
- **Opciones de códec**: calidad, modos sin pérdida, submuestreo de croma, esfuerzo/velocidad y los ajustes avanzados de cada códec
- **Redimensionado**: Lanczos3, Mitchell, Catmull-Rom, Triangle, hqx (pixel art) y variantes de Magic Kernel, con bloqueo de proporción, modo de ajuste, alfa premultiplicado y RGB lineal
- **Vista previa en vivo**: observa el resultado comprimido y su tamaño mientras cambias los ajustes
- **Totalmente local**: toda la codificación y decodificación se ejecuta en un Web Worker con códecs WebAssembly

### Además: edición de varias imágenes

- **Añade muchas imágenes a la vez**: suelta o selecciona varios archivos y añade más cuando quieras
- **Ajustes por imagen**: cada imagen conserva su propio formato, redimensionado y opciones de códec
- **Aplicar a todas**: copia los ajustes de una imagen a todas las demás con un solo clic (las dimensiones se adaptan a la proporción de cada imagen)
- **Descargar todo en ZIP**: comprime todas las imágenes y guárdalas juntas en un único archivo ZIP

## Créditos

Los códecs de imagen provienen de <a href="https://github.com/jamsinclair/jSquash" target="_blank" rel="noopener noreferrer">jSquash</a>, que empaqueta los códecs WebAssembly de <a href="https://github.com/googlechromelabs/squoosh" target="_blank" rel="noopener noreferrer">Squoosh</a>.

## Licencia

[MIT](../../LICENSE)
