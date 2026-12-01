import type { CompressOutput, CompressRequest, CompressResponse } from './protocol'
import type { ImageSettings } from './settings'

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
    pending?.reject(new Error(event.message || '압축 중 오류가 발생했어요.'))
    pending = null
    resetWorker()
  })
  return worker
}

/** 진행 중인 작업을 즉시 끊는 유일한 방법은 워커를 종료하는 것이다. 다음 요청 때 새로 만든다. */
function resetWorker() {
  worker?.terminate()
  worker = null
}

/**
 * 한 번에 하나의 압축만 수행한다. 새 요청이 오면 이전 작업은 취소된다(최신 요청 우선).
 * 슬라이더를 끄는 동안 오래된 인코딩이 큐에 쌓여 결과가 늦게 나오는 것을 막는다.
 */
export function compressImage(file: File, settings: ImageSettings, signal: AbortSignal) {
  if (pending) {
    pending.reject(new DOMException('Superseded', 'AbortError'))
    pending = null
    resetWorker()
  }

  return new Promise<CompressOutput>((resolve, reject) => {
    const id = nextId++
    pending = { id, resolve, reject }

    signal.addEventListener(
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
