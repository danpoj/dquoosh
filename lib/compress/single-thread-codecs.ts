import type { AVIFModule } from '@jsquash/avif/codec/enc/avif_enc'
import type { JXLModule } from '@jsquash/jxl/codec/enc/jxl_enc'
import type { CompressErrorCode } from './protocol'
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
  const opts = options.lossless ? { ...options, quality: 100, qualityAlpha: -1, subsample: 3 } : options
  const bytes = new Uint8Array(image.data.buffer as ArrayBuffer, image.data.byteOffset, image.data.byteLength)
  const output = avif.encode(bytes, image.width, image.height, opts)
  if (!output) throw new Error('avif-encode-failed' satisfies CompressErrorCode)
  return output.buffer as ArrayBuffer
}

export async function encodeJxl(image: ImageData, options: JxlOptions) {
  const jxl = await getJxl()
  const opts = options.lossless ? { ...options, quality: 100, lossyModular: false } : options
  const output = jxl.encode(image.data, image.width, image.height, opts)
  if (!output) throw new Error('jxl-encode-failed' satisfies CompressErrorCode)
  return output.buffer as ArrayBuffer
}

export async function optimiseOxipng(image: ImageData, options: OxipngOptions) {
  const { optimise_raw } = await getOxipng()
  return optimise_raw(image.data, image.width, image.height, options.level, options.interlace, options.optimiseAlpha)
    .buffer as ArrayBuffer
}
