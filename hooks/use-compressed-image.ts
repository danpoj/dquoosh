'use client'

import { useEffect, useState, useSyncExternalStore } from 'react'
import { compressImage } from '@/lib/compress/client'
import type { CompressOutput } from '@/lib/compress/protocol'
import type { ImageSettings } from '@/lib/compress/settings'

/** 슬라이더를 끄는 동안 매 프레임 인코딩하지 않도록 잠깐 기다렸다가 압축한다. */
const DEBOUNCE_MS = 200

export type CompressResult = {
  blob: Blob
  /** 다운로드용 결과 파일 */
  url: string
  /** 화면 표시용. 브라우저가 결과 형식을 못 보여 주면 PNG 로 바꾼 미리보기, 아니면 url 과 같다 */
  previewUrl: string
  width: number
  height: number
  extension: string
}

type Entry = {
  settings: ImageSettings
  result?: CompressResult
  error?: string
}

/**
 * 이미지별 마지막 압축 결과. 결과가 바뀌거나 지워질 때 이전 Blob URL 을 직접 해제한다.
 * 갤러리가 이미지를 넘겨도 결과가 남아 있어, 캐러셀이 다른 이미지의 결과도 계속 보여 줄 수 있다.
 */
export class CompressionStore {
  private entries = new Map<string, Entry>()
  private listeners = new Set<() => void>()

  subscribe = (listener: () => void) => {
    this.listeners.add(listener)
    return () => this.listeners.delete(listener)
  }

  getSnapshot = () => this.entries

  get(id: string) {
    return this.entries.get(id)
  }

  set(id: string, entry: Entry) {
    revoke(this.entries.get(id))
    this.entries = new Map(this.entries).set(id, entry)
    this.emit()
  }

  /**
   * 아직 결과가 없을 때만 넣는다. 일괄 다운로드가 만든 결과가 편집 중에 새로 나온 결과를 덮어쓰지 않게 한다.
   * 넣지 않았으면 false 를 돌려주며, 이때 호출한 쪽이 만든 Blob URL 을 해제해야 한다.
   */
  setIfAbsent(id: string, entry: Entry) {
    if (this.entries.has(id)) return false
    this.set(id, entry)
    return true
  }

  delete(id: string) {
    if (!this.entries.has(id)) return
    revoke(this.entries.get(id))
    this.entries = new Map(this.entries)
    this.entries.delete(id)
    this.emit()
  }

  clear() {
    for (const entry of this.entries.values()) revoke(entry)
    this.entries = new Map()
    this.emit()
  }

  private emit() {
    for (const listener of this.listeners) listener()
  }
}

/** 워커 출력에서 Blob 과 Blob URL 을 만든다. 만든 URL 은 저장소가 해제한다 */
export function toResult({ buffer, mimeType, preview, ...output }: CompressOutput): CompressResult {
  const blob = new Blob([buffer], { type: mimeType })
  const url = URL.createObjectURL(blob)
  const previewUrl = preview ? URL.createObjectURL(preview) : url
  return { ...output, blob, url, previewUrl }
}

export function revoke(entry: Entry | undefined) {
  const result = entry?.result
  if (!result) return
  URL.revokeObjectURL(result.url)
  if (result.previewUrl !== result.url) URL.revokeObjectURL(result.previewUrl)
}

/** 갤러리가 살아 있는 동안 쓰는 결과 저장소. 갤러리가 사라지면 모든 Blob URL 을 해제한다 */
export function useCompressionStore() {
  const [store] = useState(() => new CompressionStore())
  useEffect(() => () => store.clear(), [store])
  const entries = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getSnapshot)
  return { store, entries }
}

export type Target = { id: string; file: File; settings: ImageSettings }

/** 선택된 이미지를 압축해 저장소에 넣는다. 같은 설정의 결과가 이미 있으면 다시 압축하지 않는다 */
export function useCompressedImage(store: CompressionStore, entries: Map<string, Entry>, target: Target | undefined) {
  const id = target?.id
  const file = target?.file
  const settings = target?.settings

  useEffect(() => {
    if (id === undefined || !file || !settings || store.get(id)?.settings === settings) return

    const controller = new AbortController()
    const timer = setTimeout(() => {
      compressImage(file, settings, controller.signal).then(
        (output) => store.set(id, { settings, result: toResult(output) }),
        (error: unknown) => {
          if (error instanceof DOMException && error.name === 'AbortError') return
          store.set(id, { settings, error: error instanceof Error ? error.message : String(error) })
        },
      )
    }, DEBOUNCE_MS)

    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [store, id, file, settings])

  const entry = id === undefined ? undefined : entries.get(id)
  const isCurrent = entry?.settings === settings

  return {
    /** 현재 설정에 대한 결과가 아직 없음 */
    pending: !isCurrent,
    /** 이전 설정의 결과라도 보여 줘 깜빡임을 줄인다 */
    result: entry?.result,
    error: isCurrent ? entry?.error : undefined,
  }
}

export type Compression = ReturnType<typeof useCompressedImage>

/** 캐러셀에 띄울 주소. 선택된 이미지는 압축 중에도 직전 결과를, 나머지는 설정이 그대로일 때만 결과를 보여 준다 */
export function previewUrl(entries: Map<string, Entry>, image: Target & { url: string }, selected: boolean) {
  const entry = entries.get(image.id)
  if (!entry?.result) return image.url
  if (selected || entry.settings === image.settings) return entry.result.previewUrl
  return image.url
}
