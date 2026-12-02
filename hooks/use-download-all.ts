'use client'

import { zipSync } from 'fflate'
import { useState } from 'react'
import { useI18n } from '@/components/i18n-provider'
import { compressImageForBatch } from '@/lib/compress/client'
import { revoke, toResult, type CompressionStore, type Target } from './use-compressed-image'

const ZIP_NAME = 'dquoosh-images.zip'

export type DownloadAllProgress = { done: number; total: number }

export function baseNameOf(file: File) {
  return file.name.replace(/\.[^.]+$/, '')
}

export function saveBlob(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob)
  saveUrl(url, name)
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
}

export function saveUrl(url: string, name: string) {
  const link = document.createElement('a')
  link.href = url
  link.download = name
  link.click()
}

function uniqueName(used: Set<string>, base: string, extension: string) {
  let name = `${base}.${extension}`
  for (let n = 2; used.has(name); n++) name = `${base} (${n}).${extension}`
  used.add(name)
  return name
}

export function useDownloadAll(store: CompressionStore, images: Target[]) {
  const { t } = useI18n()
  const [progress, setProgress] = useState<DownloadAllProgress | null>(null)

  const downloadAll = async () => {
    if (progress || images.length === 0) return
    const targets = [...images]
    const files: Record<string, Uint8Array> = {}
    const used = new Set<string>()
    const failed: string[] = []

    setProgress({ done: 0, total: targets.length })
    try {
      for (const [i, { id, file, settings }] of targets.entries()) {
        try {
          const cached = store.get(id)
          let result = cached?.settings === settings ? cached.result : undefined
          if (!result) {
            const entry = { settings, result: toResult(await compressImageForBatch(file, settings)) }
            if (!store.setIfAbsent(id, entry)) revoke(entry)
            result = entry.result
          }
          const name = uniqueName(used, baseNameOf(file), result.extension)
          files[name] = new Uint8Array(await result.blob.arrayBuffer())
        } catch {
          failed.push(file.name)
        }
        setProgress({ done: i + 1, total: targets.length })
      }

      if (Object.keys(files).length > 0) {
        saveBlob(new Blob([zipSync(files, { level: 0 })], { type: 'application/zip' }), ZIP_NAME)
      }
      if (failed.length > 0) {
        window.alert(`${t.result.zipFailed}\n\n${failed.join('\n')}`)
      }
    } finally {
      setProgress(null)
    }
  }

  return { downloadAll, progress }
}
