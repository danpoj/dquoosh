import type { ImageSettings } from './settings'

export type CompressRequest = { id: number; file: File; settings: ImageSettings }

export type CompressOutput = {
  buffer: ArrayBuffer
  mimeType: string
  extension: string
  width: number
  height: number
  /** 브라우저가 직접 표시하지 못하는 형식(JPEG XL, QOI)일 때만 붙는 PNG 미리보기 */
  preview?: Blob
}

export type CompressResponse = { id: number } & (({ ok: true } & CompressOutput) | { ok: false; error: string })
