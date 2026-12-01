'use client'

import { useEffect, useState } from 'react'
import { compressImage } from '@/lib/compress/client'
import type { ImageSettings } from '@/lib/compress/settings'

/** 슬라이더를 끄는 동안 매 프레임 인코딩하지 않도록 잠깐 기다렸다가 압축한다. */
const DEBOUNCE_MS = 200

export type CompressResult = {
  blob: Blob
  url: string
  width: number
  height: number
  extension: string
}

type State = {
  file: File
  settings: ImageSettings
  result?: CompressResult
  error?: string
}

export function useCompressedImage(file: File, settings: ImageSettings) {
  const [state, setState] = useState<State | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    const timer = setTimeout(() => {
      compressImage(file, settings, controller.signal).then(
        (output) => {
          const blob = new Blob([output.buffer], { type: output.mimeType })
          const result = { ...output, blob, url: URL.createObjectURL(blob) }
          setState({ file, settings, result })
        },
        (error: unknown) => {
          if (error instanceof DOMException && error.name === 'AbortError') return
          setState({ file, settings, error: error instanceof Error ? error.message : String(error) })
        },
      )
    }, DEBOUNCE_MS)

    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [file, settings])

  const url = state?.result?.url
  useEffect(() => {
    if (!url) return
    return () => URL.revokeObjectURL(url)
  }, [url])

  const sameFile = state?.file === file
  const isCurrent = sameFile && state.settings === settings

  return {
    /** 현재 설정에 대한 결과가 아직 없음 */
    pending: !isCurrent,
    /** 같은 이미지라면 이전 설정의 결과라도 보여 줘 깜빡임을 줄인다 */
    result: sameFile ? state.result : undefined,
    error: isCurrent ? state.error : undefined,
  }
}
