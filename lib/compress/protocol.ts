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

/**
 * 워커는 사용자의 언어를 모르므로, 알려진 오류는 코드로 보내고 화면에서 번역한다.
 * 코드가 아닌 문자열(코덱 내부 오류 등)은 그대로 보여준다.
 */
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
