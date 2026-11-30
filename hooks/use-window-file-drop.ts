'use client'

import { useEffect, useEffectEvent, useState } from 'react'

function hasFiles(e: DragEvent) {
  return e.dataTransfer?.types.includes('Files') ?? false
}

/**
 * 윈도우 전체에서 파일 드래그 앤 드롭을 감지한다.
 * 자식 요소를 오갈 때 dragenter/dragleave 가 번갈아 발생해 깜빡이지 않도록 depth 카운터를 사용한다.
 */
export function useWindowFileDrop(onDrop: (files: File[]) => void) {
  const [isDragging, setIsDragging] = useState(false)
  const handleDrop = useEffectEvent(onDrop)

  useEffect(() => {
    let depth = 0

    const onDragEnter = (e: DragEvent) => {
      if (!hasFiles(e)) return
      e.preventDefault()
      depth += 1
      setIsDragging(true)
    }

    const onDragOver = (e: DragEvent) => {
      if (!hasFiles(e)) return
      e.preventDefault()
      if (e.dataTransfer) e.dataTransfer.dropEffect = 'copy'
    }

    const onDragLeave = (e: DragEvent) => {
      if (!hasFiles(e)) return
      depth = Math.max(0, depth - 1)
      if (depth === 0) setIsDragging(false)
    }

    const onDropEvent = (e: DragEvent) => {
      if (!hasFiles(e)) return
      e.preventDefault()
      depth = 0
      setIsDragging(false)
      handleDrop(Array.from(e.dataTransfer?.files ?? []))
    }

    window.addEventListener('dragenter', onDragEnter)
    window.addEventListener('dragover', onDragOver)
    window.addEventListener('dragleave', onDragLeave)
    window.addEventListener('drop', onDropEvent)
    return () => {
      window.removeEventListener('dragenter', onDragEnter)
      window.removeEventListener('dragover', onDragOver)
      window.removeEventListener('dragleave', onDragLeave)
      window.removeEventListener('drop', onDropEvent)
    }
  }, [])

  return isDragging
}
