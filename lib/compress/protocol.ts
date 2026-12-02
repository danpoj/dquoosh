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

export const COMPRESS_ERROR_CODES = [
  'unsupported-format',
  'avif-encode-failed',
  'jxl-encode-failed',
  'worker-crashed',
] as const

export type CompressErrorCode = (typeof COMPRESS_ERROR_CODES)[number]

export const isCompressErrorCode = (value: string): value is CompressErrorCode =>
  (COMPRESS_ERROR_CODES as readonly string[]).includes(value)

export type CompressResponse = { id: number } & (({ ok: true } & CompressOutput) | { ok: false; error: string })
