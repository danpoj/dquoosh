'use client'

import { useEffect, useState, useSyncExternalStore } from 'react'
import { compressImage } from '@/lib/compress/client'
import type { CompressOutput } from '@/lib/compress/protocol'
import type { ImageSettings } from '@/lib/compress/settings'

const DEBOUNCE_MS = 200

export type CompressResult = {
  blob: Blob
  url: string
  previewUrl: string
  width: number
  height: number
  extension: string
}

export type Entry = {
  settings: ImageSettings
  result?: CompressResult
  error?: string
}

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

export function useCompressionStore() {
  const [store] = useState(() => new CompressionStore())
  useEffect(() => () => store.clear(), [store])
  const entries = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getSnapshot)
  return { store, entries }
}

export type Target = { id: string; file: File; settings: ImageSettings }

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
    pending: !isCurrent,
    result: entry?.result,
    error: isCurrent ? entry?.error : undefined,
  }
}

export type Compression = ReturnType<typeof useCompressedImage>

export function previewUrl(entries: Map<string, Entry>, image: Target & { url: string }, selected: boolean) {
  const entry = entries.get(image.id)
  if (!entry?.result) return image.url
  if (selected || entry.settings === image.settings) return entry.result.previewUrl
  return image.url
}
