import type { CompressErrorCode, CompressOutput, CompressRequest, CompressResponse } from './protocol'
import type { ImageSettings } from './settings'

function createCompressor() {
  let worker: Worker | null = null
  let nextId = 0
  let pending: { id: number; resolve: (output: CompressOutput) => void; reject: (error: unknown) => void } | null = null

  function getWorker() {
    if (worker) return worker
    worker = new Worker(new URL('./compress.worker.ts', import.meta.url), { type: 'module' })
    worker.addEventListener('message', (event: MessageEvent<CompressResponse>) => {
      const response = event.data
      if (pending?.id !== response.id) return
      const { resolve, reject } = pending
      pending = null
      if (response.ok) resolve(response)
      else reject(new Error(response.error))
    })
    worker.addEventListener('error', (event) => {
      pending?.reject(new Error(event.message || ('worker-crashed' satisfies CompressErrorCode)))
      pending = null
      resetWorker()
    })
    return worker
  }

  function resetWorker() {
    worker?.terminate()
    worker = null
  }

  return function compress(file: File, settings: ImageSettings, signal?: AbortSignal) {
    if (pending) {
      pending.reject(new DOMException('Superseded', 'AbortError'))
      pending = null
      resetWorker()
    }

    return new Promise<CompressOutput>((resolve, reject) => {
      const id = nextId++
      pending = { id, resolve, reject }

      signal?.addEventListener(
        'abort',
        () => {
          if (pending?.id !== id) return
          pending = null
          resetWorker()
          reject(new DOMException('Aborted', 'AbortError'))
        },
        { once: true },
      )

      const request: CompressRequest = { id, file, settings }
      getWorker().postMessage(request)
    })
  }
}

export const compressImage = createCompressor()

export const compressImageForBatch = createCompressor()
