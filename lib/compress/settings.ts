import { defaultOptions as avifDefaults } from '@jsquash/avif/meta'
import { defaultOptions as jpegDefaults } from '@jsquash/jpeg/meta'
import { defaultOptions as jxlDefaults } from '@jsquash/jxl/meta'
import { defaultOptions as oxipngDefaults } from '@jsquash/oxipng/meta'
import { defaultOptions as webpDefaults } from '@jsquash/webp/meta'

/* ───────────────────────── Resize ───────────────────────── */

export const RESIZE_METHODS = [
  { value: 'lanczos3', label: 'Lanczos3' },
  { value: 'mitchell', label: 'Mitchell' },
  { value: 'catrom', label: 'Catmull-Rom' },
  { value: 'triangle', label: 'Triangle (bilinear)' },
  { value: 'hqx', label: 'hqx (픽셀 아트)' },
  { value: 'magicKernel', label: 'Magic Kernel' },
  { value: 'magicKernelSharp2013', label: 'Magic Kernel Sharp 2013' },
  { value: 'magicKernelSharp2021', label: 'Magic Kernel Sharp 2021' },
] as const

export type ResizeMethod = (typeof RESIZE_METHODS)[number]['value']

/** premultiply / linearRGB 옵션은 squoosh_resize 계열 메서드에서만 쓰인다. */
export const BASIC_RESIZE_METHODS: readonly ResizeMethod[] = ['triangle', 'catrom', 'mitchell', 'lanczos3']

export type ResizeSettings = {
  enabled: boolean
  /** null 이면 원본 크기 */
  width: number | null
  height: number | null
  method: ResizeMethod
  maintainAspect: boolean
  fitMethod: 'stretch' | 'contain'
  premultiply: boolean
  linearRGB: boolean
}

/* ───────────────────────── Codecs ───────────────────────── */

export type JpegOptions = {
  quality: number
  baseline: boolean
  arithmetic: boolean
  progressive: boolean
  optimize_coding: boolean
  smoothing: number
  color_space: number
  quant_table: number
  trellis_multipass: boolean
  trellis_opt_zero: boolean
  trellis_opt_table: boolean
  trellis_loops: number
  auto_subsample: boolean
  chroma_subsample: number
  separate_chroma_quality: boolean
  chroma_quality: number
}

export type WebpOptions = {
  quality: number
  target_size: number
  target_PSNR: number
  method: number
  sns_strength: number
  filter_strength: number
  filter_sharpness: number
  filter_type: number
  partitions: number
  segments: number
  pass: number
  show_compressed: number
  preprocessing: number
  autofilter: number
  partition_limit: number
  alpha_compression: number
  alpha_filtering: number
  alpha_quality: number
  lossless: number
  exact: number
  image_hint: number
  emulate_jpeg_size: number
  thread_level: number
  low_memory: number
  near_lossless: number
  use_delta_palette: number
  use_sharp_yuv: number
}

export type AvifOptions = {
  quality: number
  qualityAlpha: number
  denoiseLevel: number
  tileRowsLog2: number
  tileColsLog2: number
  speed: number
  subsample: number
  chromaDeltaQ: boolean
  sharpness: number
  enableSharpYUV: boolean
  tune: number
  bitDepth: 8 | 10 | 12
  lossless: boolean
}

export type JxlOptions = {
  effort: number
  quality: number
  progressive: boolean
  epf: number
  lossyPalette: boolean
  decodingSpeedTier: number
  photonNoiseIso: number
  lossyModular: boolean
  lossless: boolean
}

export type OxipngOptions = {
  level: number
  interlace: boolean
  optimiseAlpha: boolean
}

export type CodecOptions = {
  mozjpeg: JpegOptions
  webp: WebpOptions
  avif: AvifOptions
  jxl: JxlOptions
  oxipng: OxipngOptions
}

export const CODECS = [
  { value: 'mozjpeg', label: 'MozJPEG', mimeType: 'image/jpeg', extension: 'jpg' },
  { value: 'webp', label: 'WebP', mimeType: 'image/webp', extension: 'webp' },
  { value: 'avif', label: 'AVIF', mimeType: 'image/avif', extension: 'avif' },
  { value: 'jxl', label: 'JPEG XL', mimeType: 'image/jxl', extension: 'jxl' },
  { value: 'oxipng', label: 'OxiPNG', mimeType: 'image/png', extension: 'png' },
  { value: 'png', label: 'PNG', mimeType: 'image/png', extension: 'png' },
  { value: 'qoi', label: 'QOI', mimeType: 'image/qoi', extension: 'qoi' },
  { value: 'original', label: '원본 유지', mimeType: '', extension: '' },
] as const

export type Codec = (typeof CODECS)[number]['value']

export type ImageSettings = {
  resize: ResizeSettings
  codec: Codec
  /** 코덱을 바꿔도 각 코덱의 옵션은 유지된다. */
  options: CodecOptions
}

export const DEFAULT_SETTINGS: ImageSettings = {
  resize: {
    enabled: false,
    width: null,
    height: null,
    method: 'lanczos3',
    maintainAspect: true,
    fitMethod: 'stretch',
    premultiply: true,
    linearRGB: true,
  },
  codec: 'mozjpeg',
  options: {
    mozjpeg: { ...jpegDefaults },
    webp: { ...webpDefaults },
    avif: { ...avifDefaults, bitDepth: 8 },
    jxl: { ...jxlDefaults },
    oxipng: { ...oxipngDefaults },
  },
}

export type Dimensions = { width: number; height: number }

/** 리사이즈 설정이 적용된 최종 출력 크기 */
export function targetSize(resize: ResizeSettings, source: Dimensions | null): Dimensions | null {
  if (!source) return null
  if (!resize.enabled) return source
  return { width: resize.width ?? source.width, height: resize.height ?? source.height }
}

/**
 * 다른 이미지에 설정을 복사한다.
 * 비율 유지 리사이즈는 픽셀값 대신 배율을 옮겨, 크기가 다른 이미지에도 같은 비율로 적용되게 한다.
 */
export function transferSettings(
  settings: ImageSettings,
  from: Dimensions | null,
  to: Dimensions | null,
): ImageSettings {
  const { resize } = settings
  if (!resize.enabled || !resize.maintainAspect || !from || !to || resize.width === null) return settings
  const scale = resize.width / from.width
  return {
    ...settings,
    resize: {
      ...resize,
      width: Math.max(1, Math.round(to.width * scale)),
      height: Math.max(1, Math.round(to.height * scale)),
    },
  }
}
