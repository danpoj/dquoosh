import type { CompressRequest, CompressResponse } from './protocol'
import { CODECS, type AvifOptions, type ImageSettings } from './settings'
import { encodeAvif as encodeAvifSingleThread, encodeJxl, optimiseOxipng } from './single-thread-codecs'

/** 같은 파일에 설정만 바꿔 다시 압축할 때 디코딩을 건너뛰기 위한 캐시 */
let decoded: { file: File; data: ImageData } | null = null

addEventListener('message', async (event: MessageEvent<CompressRequest>) => {
  const { id, file, settings } = event.data
  try {
    const result = await compress(file, settings)
    const response: CompressResponse = { id, ok: true, ...result }
    postMessage(response, { transfer: [result.buffer] })
  } catch (error) {
    const response: CompressResponse = {
      id,
      ok: false,
      error: error instanceof Error ? error.message : String(error),
    }
    postMessage(response)
  }
})

async function compress(file: File, settings: ImageSettings) {
  if (settings.codec === 'original') {
    // 원본 그대로 내보낸다. 크기 정보는 메인 스레드가 이미 알고 있으므로 디코딩하지 않는다
    const buffer = await file.arrayBuffer()
    return { buffer, mimeType: file.type, extension: file.name.split('.').pop() ?? '', width: 0, height: 0 }
  }

  const source = await getImageData(file)
  const image = await resize(source, settings)
  const buffer = await encode(image, settings)
  const preview = await createPreview(buffer, image, settings)
  const codec = CODECS.find((c) => c.value === settings.codec)!
  return {
    buffer,
    mimeType: codec.mimeType,
    extension: codec.extension,
    width: image.width,
    height: image.height,
    preview,
  }
}

async function getImageData(file: File) {
  if (decoded?.file === file) return decoded.data
  const data = await decode(file)
  decoded = { file, data }
  return data
}

/* ───────────────────────── Decode ───────────────────────── */

async function decode(file: File): Promise<ImageData> {
  // 브라우저가 지원하는 형식(JPEG/PNG/WebP/GIF/AVIF 등)은 네이티브 디코더가 가장 빠르고 EXIF 회전도 반영한다.
  try {
    const bitmap = await createImageBitmap(file)
    const canvas = new OffscreenCanvas(bitmap.width, bitmap.height)
    const ctx = canvas.getContext('2d')!
    ctx.drawImage(bitmap, 0, 0)
    bitmap.close()
    return ctx.getImageData(0, 0, canvas.width, canvas.height)
  } catch {
    // JPEG XL, QOI 처럼 브라우저가 못 읽는 형식은 jSquash 디코더로 처리
  }

  const buffer = await file.arrayBuffer()
  const data = await decodeWithJsquash(buffer)
  if (!data) throw new Error('지원하지 않는 이미지 형식이에요.')
  return data
}

async function decodeWithJsquash(buffer: ArrayBuffer): Promise<ImageData | null> {
  const bytes = new Uint8Array(buffer.slice(0, 16))
  const ascii = (start: number, end: number) => String.fromCharCode(...bytes.subarray(start, end))

  if (ascii(0, 4) === 'qoif') return (await import('@jsquash/qoi')).decode(buffer)
  if ((bytes[0] === 0xff && bytes[1] === 0x0a) || ascii(4, 8) === 'JXL ')
    return (await import('@jsquash/jxl/decode')).default(buffer)
  if (ascii(0, 4) === 'RIFF' && ascii(8, 12) === 'WEBP') return (await import('@jsquash/webp')).decode(buffer)
  if (ascii(4, 8) === 'ftyp' && /avi[fs]/.test(ascii(8, 12)))
    return (await import('@jsquash/avif/decode')).default(buffer)
  if (bytes[0] === 0x89 && ascii(1, 4) === 'PNG') return (await import('@jsquash/png')).decode(buffer)
  if (bytes[0] === 0xff && bytes[1] === 0xd8) return (await import('@jsquash/jpeg')).decode(buffer)
  return null
}

/* ───────────────────────── Resize ───────────────────────── */

async function resize(data: ImageData, { resize }: ImageSettings) {
  if (!resize.enabled) return data
  const width = resize.width ?? data.width
  const height = resize.height ?? data.height
  if (width === data.width && height === data.height) return data

  const { default: resizeImage } = await import('@jsquash/resize')
  // resize 는 입력 버퍼를 직접 건드릴 수 있어(crop) 캐시된 원본을 보호하려고 복사본을 넘긴다
  const copy = new ImageData(new Uint8ClampedArray(data.data), data.width, data.height)
  return resizeImage(copy, {
    width,
    height,
    method: resize.method,
    fitMethod: resize.maintainAspect ? 'stretch' : resize.fitMethod,
    premultiply: resize.premultiply,
    linearRGB: resize.linearRGB,
  })
}

/* ───────────────────────── Encode ───────────────────────── */

async function encode(data: ImageData, { codec, options }: ImageSettings): Promise<ArrayBuffer> {
  switch (codec) {
    case 'mozjpeg':
      return (await import('@jsquash/jpeg')).encode(data, options.mozjpeg)
    case 'webp':
      return (await import('@jsquash/webp')).encode(data, options.webp)
    case 'avif':
      return encodeAvif(data, options.avif)
    case 'jxl':
      return encodeJxl(data, options.jxl)
    case 'oxipng':
      return optimiseOxipng(data, options.oxipng)
    case 'png':
      return (await import('@jsquash/png')).encode(data)
    case 'qoi':
      return (await import('@jsquash/qoi')).encode(data)
    default:
      throw new Error(`알 수 없는 코덱: ${codec satisfies 'original'}`)
  }
}

/* ───────────────────────── Preview ───────────────────────── */

/**
 * JPEG XL · QOI 는 대부분의 브라우저가 <img> 로 못 보여 주므로 PNG 로 바꾼 미리보기를 따로 만든다.
 * JPEG XL 은 손실 압축이라 인코딩 결과를 다시 디코딩해야 실제 화질이 보인다. QOI 는 무손실이라 입력 그대로 쓴다.
 */
async function createPreview(buffer: ArrayBuffer, image: ImageData, { codec }: ImageSettings) {
  if (codec !== 'jxl' && codec !== 'qoi') return undefined
  const data = codec === 'jxl' ? await (await import('@jsquash/jxl/decode')).default(buffer) : image
  const canvas = new OffscreenCanvas(data.width, data.height)
  canvas.getContext('2d')!.putImageData(data, 0, 0)
  return canvas.convertToBlob({ type: 'image/png' })
}

async function encodeAvif(data: ImageData, options: AvifOptions) {
  if (options.bitDepth === 8) return encodeAvifSingleThread(data, options)

  // 10/12bit 인코딩은 Uint16Array 픽셀이 필요하므로 8bit 값을 해당 비트 범위로 늘린다
  const max = 2 ** options.bitDepth - 1
  const wide = new Uint16Array(data.data.length)
  for (let i = 0; i < wide.length; i++) wide[i] = Math.round((data.data[i] * max) / 255)
  return encodeAvifSingleThread({ data: wide, width: data.width, height: data.height }, options)
}
