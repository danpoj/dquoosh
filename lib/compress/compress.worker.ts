import type { CompressErrorCode, CompressRequest, CompressResponse } from './protocol'
import { CODECS, OPAQUE_CODECS, type AvifOptions, type ImageSettings } from './settings'
import { encodeAvif as encodeAvifSingleThread, encodeJxl, optimiseOxipng } from './single-thread-codecs'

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

async function decode(file: File): Promise<ImageData> {
  try {
    const bitmap = await createImageBitmap(file)
    const canvas = new OffscreenCanvas(bitmap.width, bitmap.height)
    const ctx = canvas.getContext('2d')!
    ctx.drawImage(bitmap, 0, 0)
    bitmap.close()
    return ctx.getImageData(0, 0, canvas.width, canvas.height)
  } catch {}

  const buffer = await file.arrayBuffer()
  const data = await decodeWithJsquash(buffer)
  if (!data) throw new Error('unsupported-format' satisfies CompressErrorCode)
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

async function resize(data: ImageData, { resize, codec }: ImageSettings) {
  if (!resize.enabled) return data
  const width = resize.width ?? data.width
  const height = resize.height ?? data.height
  if (width === data.width && height === data.height) return data

  const fitMethod = resize.maintainAspect ? 'stretch' : resize.fitMethod
  if (fitMethod !== 'contain') return resizeTo(data, width, height, fitMethod, resize)

  const scale = Math.min(width / data.width, height / data.height)
  const fitWidth = Math.min(width, Math.max(1, Math.round(data.width * scale)))
  const fitHeight = Math.min(height, Math.max(1, Math.round(data.height * scale)))
  const fitted =
    fitWidth === data.width && fitHeight === data.height
      ? data
      : await resizeTo(data, fitWidth, fitHeight, 'stretch', resize)
  const transparent = resize.transparentBackground && !OPAQUE_CODECS.includes(codec)
  return pad(fitted, width, height, transparent ? null : parseHex(resize.background))
}

async function resizeTo(
  data: ImageData,
  width: number,
  height: number,
  fitMethod: 'stretch' | 'cover',
  resize: ImageSettings['resize'],
) {
  const { default: resizeImage } = await import('@jsquash/resize')
  const copy = new ImageData(new Uint8ClampedArray(data.data), data.width, data.height)
  return resizeImage(copy, {
    width,
    height,
    method: resize.method,
    // @jsquash/resize's 'contain' crops the source to the target aspect ratio, which is object-fit: cover.
    fitMethod: fitMethod === 'cover' ? 'contain' : 'stretch',
    premultiply: resize.premultiply,
    linearRGB: resize.linearRGB,
  })
}

/** Centers `image` on a `width`×`height` canvas. A null background stays transparent. */
function pad(image: ImageData, width: number, height: number, background: [number, number, number] | null) {
  const out = new ImageData(width, height)
  const dst = out.data
  if (background) {
    for (let i = 0; i < dst.length; i += 4) {
      dst[i] = background[0]
      dst[i + 1] = background[1]
      dst[i + 2] = background[2]
      dst[i + 3] = 255
    }
  }

  const offsetX = Math.floor((width - image.width) / 2)
  const offsetY = Math.floor((height - image.height) / 2)
  const src = image.data
  for (let y = 0; y < image.height; y++) {
    const srcRow = y * image.width * 4
    const dstRow = ((y + offsetY) * width + offsetX) * 4
    if (!background) {
      dst.set(src.subarray(srcRow, srcRow + image.width * 4), dstRow)
      continue
    }
    for (let x = 0; x < image.width * 4; x += 4) {
      const alpha = src[srcRow + x + 3] / 255
      for (let c = 0; c < 3; c++) {
        dst[dstRow + x + c] = src[srcRow + x + c] * alpha + background[c] * (1 - alpha)
      }
      dst[dstRow + x + 3] = 255
    }
  }
  return out
}

function parseHex(hex: string): [number, number, number] {
  const value = Number.parseInt(hex.replace('#', ''), 16)
  if (Number.isNaN(value)) return [255, 255, 255]
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255]
}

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
      throw new Error(`Unknown codec: ${codec satisfies 'original'}`)
  }
}

async function createPreview(buffer: ArrayBuffer, image: ImageData, { codec }: ImageSettings) {
  if (codec !== 'jxl' && codec !== 'qoi') return undefined
  const data = codec === 'jxl' ? await (await import('@jsquash/jxl/decode')).default(buffer) : image
  const canvas = new OffscreenCanvas(data.width, data.height)
  canvas.getContext('2d')!.putImageData(data, 0, 0)
  return canvas.convertToBlob({ type: 'image/png' })
}

async function encodeAvif(data: ImageData, options: AvifOptions) {
  if (options.bitDepth === 8) return encodeAvifSingleThread(data, options)

  const max = 2 ** options.bitDepth - 1
  const wide = new Uint16Array(data.data.length)
  for (let i = 0; i < wide.length; i++) wide[i] = Math.round((data.data[i] * max) / 255)
  return encodeAvifSingleThread({ data: wide, width: data.width, height: data.height }, options)
}
