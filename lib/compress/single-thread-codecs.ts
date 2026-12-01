/**
 * AVIF · JPEG XL · OxiPNG 의 단일 스레드 인코더를 직접 불러온다.
 *
 * jSquash 의 기본 encode()/optimise() 는 쓰레드를 쓸 수 있으면 멀티스레드 빌드를 동적 import 한다.
 * 그 빌드들은 자기 자신을 다시 Worker 로 띄우는 순환 구조라 Turbopack 프로덕션 빌드가 끝나지 않는다.
 * 이 앱은 COOP/COEP 헤더가 없어 SharedArrayBuffer(=wasm 쓰레드)를 못 쓰므로
 * 멀티스레드 빌드는 어차피 실행되지 않는다. 단일 스레드 빌드만 번들에 넣어도 동작은 같다.
 */
import type { AVIFModule } from '@jsquash/avif/codec/enc/avif_enc'
import type { JXLModule } from '@jsquash/jxl/codec/enc/jxl_enc'
import type { AvifOptions, JxlOptions, OxipngOptions } from './settings'

let avifModule: Promise<AVIFModule> | undefined
let jxlModule: Promise<JXLModule> | undefined
let oxipngModule: Promise<typeof import('@jsquash/oxipng/codec/pkg/squoosh_oxipng')> | undefined

function getAvif() {
  avifModule ??= import('@jsquash/avif/codec/enc/avif_enc').then(({ default: factory }) =>
    factory({ noInitialRun: true }),
  )
  return avifModule
}

function getJxl() {
  jxlModule ??= import('@jsquash/jxl/codec/enc/jxl_enc').then(({ default: factory }) => factory({ noInitialRun: true }))
  return jxlModule
}

function getOxipng() {
  oxipngModule ??= import('@jsquash/oxipng/codec/pkg/squoosh_oxipng').then(async (mod) => {
    await mod.default()
    return mod
  })
  return oxipngModule
}

type ImageData16 = { data: Uint16Array; width: number; height: number }

export async function encodeAvif(image: ImageData | ImageData16, options: AvifOptions) {
  const avif = await getAvif()
  // jSquash encode() 와 같은 규칙: 무손실이면 품질 100 · 4:4:4 로 고정
  const opts = options.lossless ? { ...options, quality: 100, qualityAlpha: -1, subsample: 3 } : options
  // 8bit 는 RGBA 바이트, 10/12bit 는 Uint16 픽셀을 바이트로 본 그대로 넘긴다 (워커 안에서 만든 일반 ArrayBuffer)
  const bytes = new Uint8Array(image.data.buffer as ArrayBuffer, image.data.byteOffset, image.data.byteLength)
  const output = avif.encode(bytes, image.width, image.height, opts)
  if (!output) throw new Error('AVIF 인코딩에 실패했어요.')
  return output.buffer as ArrayBuffer
}

export async function encodeJxl(image: ImageData, options: JxlOptions) {
  const jxl = await getJxl()
  // 무손실에서는 품질 100 · lossyModular 끔. lossyPalette 는 무손실 위에서 쓰는 옵션이라 그대로 둔다
  const opts = options.lossless ? { ...options, quality: 100, lossyModular: false } : options
  const output = jxl.encode(image.data, image.width, image.height, opts)
  if (!output) throw new Error('JPEG XL 인코딩에 실패했어요.')
  return output.buffer as ArrayBuffer
}

export async function optimiseOxipng(image: ImageData, options: OxipngOptions) {
  const { optimise_raw } = await getOxipng()
  return optimise_raw(image.data, image.width, image.height, options.level, options.interlace, options.optimiseAlpha)
    .buffer as ArrayBuffer
}
