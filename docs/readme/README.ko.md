<p align="center">
  <img src="../../public/opengraph.png" alt="dquoosh — 이미지를 더 작게!" width="600" />
</p>

<p align="center">
  <a href="../../README.md">English</a> ·
  <strong>한국어</strong> ·
  <a href="README.ja.md">日本語</a> ·
  <a href="README.zh-CN.md">简体中文</a> ·
  <a href="README.zh-TW.md">繁體中文</a> ·
  <a href="README.es.md">Español</a> ·
  <a href="README.fr.md">Français</a> ·
  <a href="README.de.md">Deutsch</a>
</p>

<a href="https://dquoosh.danpoj.site/" target="_blank" rel="noopener noreferrer"><strong>dquoosh</strong></a>는 브라우저에서 동작하는 이미지 압축기예요. 선명한 화질은 지키면서 이미지 파일 크기를 줄여 주고, 모든 작업이 내 기기 안에서 이루어져요. 이미지는 어디에도 업로드되지 않아요.

### Squoosh에 여러 이미지 편집을 더했어요

dquoosh는 <a href="https://github.com/googlechromelabs/squoosh" target="_blank" rel="noopener noreferrer">Squoosh</a>와 같은 코덱을 기반으로 만들었어요. 그래서 Squoosh로 할 수 있는 모든 것에 더해, 이미지를 한 장씩이 아니라 **여러 장을 한 번에 열고, 편집하고, 내보낼 수 있어요**.

### Squoosh의 모든 기능

- **포맷**: MozJPEG, WebP, AVIF, JPEG XL, OxiPNG, PNG, QOI 또는 원본 유지
- **코덱 옵션**: 품질, 무손실 모드, 크로마 서브샘플링, 압축 노력/속도, 코덱별 고급 설정
- **리사이즈**: Lanczos3, Mitchell, Catmull-Rom, Triangle, hqx(픽셀 아트), Magic Kernel 계열을 지원하며 비율 유지, 맞춤 방식, 알파 사전 곱셈, 선형 RGB 옵션 제공
- **실시간 미리보기**: 설정을 바꾸면 압축 결과와 파일 크기 변화를 바로 확인
- **완전한 로컬 처리**: 모든 인코딩과 디코딩은 Web Worker에서 WebAssembly 코덱으로 실행

### 추가 기능: 여러 이미지 편집

- **여러 이미지 한 번에 추가** — 파일 여러 개를 끌어다 놓거나 선택하고, 언제든 더 추가할 수 있어요
- **이미지별 설정** — 이미지마다 포맷, 리사이즈, 코덱 옵션을 따로 유지해요
- **모든 이미지에 적용** — 한 번의 클릭으로 한 이미지의 설정을 나머지 모든 이미지에 복사해요 (리사이즈 크기는 각 이미지의 비율에 맞춰 조정돼요)
- **ZIP으로 모두 다운로드** — 모든 이미지를 압축해 ZIP 파일 하나로 저장해요

## 크레딧

이미지 코덱은 <a href="https://github.com/googlechromelabs/squoosh" target="_blank" rel="noopener noreferrer">Squoosh</a>의 WebAssembly 코덱을 패키징한 <a href="https://github.com/jamsinclair/jSquash" target="_blank" rel="noopener noreferrer">jSquash</a>를 사용해요.

## 라이선스

[MIT](../../LICENSE)
