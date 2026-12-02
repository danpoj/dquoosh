import type { ImageSettings } from './settings'

export type CompressRequest = { id: number; file: File; settings: ImageSettings }

export type CompressOutput = {
  buffer: ArrayBuffer
  mimeType: string
  extension: string
  width: number
  height: number
  preview?: Blob
}

export type CompressResponse = { id: number } & (({ ok: true } & CompressOutput) | { ok: false; error: string })
