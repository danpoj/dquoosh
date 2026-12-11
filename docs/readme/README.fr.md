<p align="center">
  <img src="../../public/opengraph.png" alt="dquoosh — Allégez vos images !" width="600" />
</p>

<p align="center">
  <a href="../../README.md">English</a> ·
  <a href="README.ko.md">한국어</a> ·
  <a href="README.ja.md">日本語</a> ·
  <a href="README.zh-CN.md">简体中文</a> ·
  <a href="README.zh-TW.md">繁體中文</a> ·
  <a href="README.es.md">Español</a> ·
  <strong>Français</strong> ·
  <a href="README.de.md">Deutsch</a>
</p>

<a href="https://dquoosh.danpoj.site/" target="_blank" rel="noopener noreferrer"><strong>dquoosh</strong></a> est un compresseur d'images qui fonctionne dans le navigateur. Il réduit la taille des fichiers image tout en préservant leur netteté, et tout s'exécute sur votre propre appareil : vos images ne sont jamais envoyées nulle part.

### Squoosh, avec plusieurs images en plus

dquoosh repose sur les mêmes codecs que <a href="https://github.com/googlechromelabs/squoosh" target="_blank" rel="noopener noreferrer">Squoosh</a>. Vous disposez donc de tout ce que Squoosh sait faire, **et pouvez en plus ouvrir, modifier et exporter de nombreuses images à la fois**, au lieu d'une seule.

### Tout ce que propose Squoosh

- **Formats** : MozJPEG, WebP, AVIF, JPEG XL, OxiPNG, PNG, QOI, ou conservation du fichier d'origine
- **Options des codecs** : qualité, modes sans perte, sous-échantillonnage chroma, effort/vitesse et réglages avancés de chaque codec
- **Redimensionnement** : Lanczos3, Mitchell, Catmull-Rom, Triangle, hqx (pixel art) et variantes Magic Kernel, avec verrouillage des proportions, mode d'ajustement, alpha prémultiplié et RVB linéaire
- **Aperçu en direct** : visualisez le résultat compressé et l'évolution de sa taille pendant que vous ajustez les réglages
- **Entièrement local** : tout l'encodage et le décodage s'effectuent dans un Web Worker avec des codecs WebAssembly

### En plus : l'édition de plusieurs images

- **Ajoutez plusieurs images à la fois** — déposez ou sélectionnez plusieurs fichiers, et ajoutez-en à tout moment
- **Réglages par image** — chaque image conserve son format, son redimensionnement et ses options de codec
- **Appliquer à toutes** — copiez les réglages d'une image sur toutes les autres en un clic (les dimensions s'adaptent aux proportions de chaque image)
- **Tout télécharger en ZIP** — compressez toutes les images et enregistrez-les dans un seul fichier ZIP

## Crédits

Les codecs d'image sont fournis par <a href="https://github.com/jamsinclair/jSquash" target="_blank" rel="noopener noreferrer">jSquash</a>, qui regroupe les codecs WebAssembly de <a href="https://github.com/googlechromelabs/squoosh" target="_blank" rel="noopener noreferrer">Squoosh</a>.

## Licence

[MIT](../../LICENSE)
