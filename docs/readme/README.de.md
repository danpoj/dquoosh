<p align="center">
  <img src="../../public/opengraph.png" alt="dquoosh — Mach Bilder kleiner!" width="600" />
</p>

<p align="center">
  <a href="../../README.md">English</a> ·
  <a href="README.ko.md">한국어</a> ·
  <a href="README.ja.md">日本語</a> ·
  <a href="README.zh-CN.md">简体中文</a> ·
  <a href="README.zh-TW.md">繁體中文</a> ·
  <a href="README.es.md">Español</a> ·
  <a href="README.fr.md">Français</a> ·
  <strong>Deutsch</strong>
</p>

<a href="https://dquoosh.danpoj.site/" target="_blank" rel="noopener noreferrer"><strong>dquoosh</strong></a> ist ein Bildkompressor, der im Browser läuft. Er verkleinert Bilddateien, ohne dass sie an Schärfe verlieren, und alles passiert auf deinem eigenen Gerät – deine Bilder werden nirgendwohin hochgeladen.

### Squoosh, nur mit mehreren Bildern

dquoosh basiert auf denselben Codecs wie <a href="https://github.com/googlechromelabs/squoosh" target="_blank" rel="noopener noreferrer">Squoosh</a>. Du bekommst also alles, was Squoosh kann – **und zusätzlich kannst du viele Bilder gleichzeitig öffnen, bearbeiten und exportieren**, statt nur eines nach dem anderen.

### Alles aus Squoosh

- **Formate**: MozJPEG, WebP, AVIF, JPEG XL, OxiPNG, PNG, QOI oder die Originaldatei beibehalten
- **Codec-Optionen**: Qualität, verlustfreie Modi, Chroma-Unterabtastung, Aufwand/Geschwindigkeit und die erweiterten Einstellungen jedes Codecs
- **Größe ändern**: Lanczos3, Mitchell, Catmull-Rom, Triangle, hqx (Pixel-Art) und Magic-Kernel-Varianten, mit festem Seitenverhältnis, Anpassungsmethode, vormultipliziertem Alpha und linearem RGB
- **Live-Vorschau**: Sieh das komprimierte Ergebnis und die Dateigröße, während du die Einstellungen anpasst
- **Vollständig lokal**: Das gesamte Kodieren und Dekodieren läuft in einem Web Worker mit WebAssembly-Codecs

### Zusätzlich: mehrere Bilder bearbeiten

- **Viele Bilder auf einmal hinzufügen** – lege mehrere Dateien ab oder wähle sie aus und füge jederzeit weitere hinzu
- **Einstellungen pro Bild** – jedes Bild behält sein eigenes Format, seine Größe und seine Codec-Optionen
- **Auf alle anwenden** – übertrage die Einstellungen eines Bildes mit einem Klick auf alle anderen (die Abmessungen richten sich nach dem Seitenverhältnis des jeweiligen Bildes)
- **Alle als ZIP herunterladen** – komprimiere alle Bilder und speichere sie gemeinsam in einer ZIP-Datei

## Danksagung

Die Bild-Codecs stammen von <a href="https://github.com/jamsinclair/jSquash" target="_blank" rel="noopener noreferrer">jSquash</a>, das die WebAssembly-Codecs aus <a href="https://github.com/googlechromelabs/squoosh" target="_blank" rel="noopener noreferrer">Squoosh</a> bündelt.

## Lizenz

[MIT](../../LICENSE)
