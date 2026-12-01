'use client'

import { zipSync } from 'fflate'
import { useState } from 'react'
import { compressImageForBatch } from '@/lib/compress/client'
import { revoke, toResult, type CompressionStore, type Target } from './use-compressed-image'

const ZIP_NAME = 'dquoosh-images.zip'

export type DownloadAllProgress = { done: number; total: number }

/** 파일 이름에서 확장자를 뗀다 */
export function baseNameOf(file: File) {
  return file.name.replace(/\.[^.]+$/, '')
}

/** Blob 을 파일로 저장한다 */
export function saveBlob(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob)
  saveUrl(url, name)
  // 클릭 직후 해제하면 일부 브라우저에서 다운로드가 끊기므로 잠시 뒤에 해제한다
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
}

/** 이미 만들어 둔 Blob URL 을 파일로 저장한다 */
export function saveUrl(url: string, name: string) {
  const link = document.createElement('a')
  link.href = url
  link.download = name
  link.click()
}

/** 같은 이름이 있으면 "이름 (2).webp" 처럼 번호를 붙인다 */
function uniqueName(used: Set<string>, base: string, extension: string) {
  let name = `${base}.${extension}`
  for (let n = 2; used.has(name); n++) name = `${base} (${n}).${extension}`
  used.add(name)
  return name
}

/**
 * 모든 이미지를 현재 설정으로 압축해 ZIP 하나로 저장한다.
 * 설정이 그대로인 결과는 다시 압축하지 않고, 새로 압축한 결과는 아직 결과가 없는 이미지에 한해 저장소에도 넣어 캐러셀이 쓰게 한다.
 */
export function useDownloadAll(store: CompressionStore, images: Target[]) {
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
          // 저장소가 URL 을 해제해도 Blob 자체는 남아 있어 그대로 읽을 수 있다
          const name = uniqueName(used, baseNameOf(file), result.extension)
          files[name] = new Uint8Array(await result.blob.arrayBuffer())
        } catch {
          failed.push(file.name)
        }
        setProgress({ done: i + 1, total: targets.length })
      }

      if (Object.keys(files).length > 0) {
        // 이미지는 이미 압축된 형식이라 ZIP 압축은 생략하고(level 0) 묶기만 한다
        saveBlob(new Blob([zipSync(files, { level: 0 })], { type: 'application/zip' }), ZIP_NAME)
      }
      if (failed.length > 0) {
        window.alert(`다음 이미지는 변환하지 못해 ZIP 에서 빠졌어요.\n\n${failed.join('\n')}`)
      }
    } finally {
      setProgress(null)
    }
  }

  return { downloadAll, progress }
}
