'use client'

import { useEffect, useRef } from 'react'

const BLOBS = [
  '/blobs/blob-blue.svg',
  '/blobs/blob-green.svg',
  '/blobs/blob-orange.svg',
  '/blobs/blob-purple.svg',
  '/blobs/blob-red.svg',
]

/** 블롭 하나가 떨어지기 시작하는 간격 */
const SPAWN_INTERVAL_MS = 45
/** 다 쌓이지 않더라도 이 시간이 지나면 시뮬레이션을 멈춘다 */
const MAX_DURATION_MS = 15_000
/** 블롭 그림은 200×200 viewBox 안에서 지름이 약 170이라, 충돌 원은 표시 크기보다 조금 작게 잡는다 */
const HIT_RADIUS_RATIO = 0.43
/** 화면 크기와 상관없이 고정된 블롭 표시 크기(px) */
const BLOB_SIZE = 96
/** 중력 배율. matter-js 기본값은 1 */
const GRAVITY = 2.2
const STEP_MS = 1000 / 60

/**
 * 업로드 화면이 열릴 때마다 배경에 블롭이 위에서 떨어져 바닥에 쌓이는 연출.
 * 부모에 `relative isolate` 가 있어야 하며, 무늬 배경 바로 뒤에 둔다.
 */
export function FallingBlobs() {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let cancelled = false
    let frame = 0
    const elements: HTMLImageElement[] = []

    // 물리 엔진은 이 연출에만 쓰이므로 첫 화면 번들에서 빼고 필요할 때 불러온다
    import('matter-js').then(({ default: Matter }) => {
      if (cancelled) return
      const { Engine, Bodies, Body, Composite } = Matter

      const width = container.clientWidth
      const height = container.clientHeight
      const size = BLOB_SIZE
      const count = Math.min(Math.max(Math.round((0.2 * width * height) / (size * size)), 12), 90)

      const engine = Engine.create({ enableSleeping: true, gravity: { x: 0, y: GRAVITY } })
      const wall = { isStatic: true, friction: 0.4 }
      const thickness = 200
      Composite.add(engine.world, [
        Bodies.rectangle(width / 2, height + thickness / 2, width + thickness * 2, thickness, wall),
        Bodies.rectangle(-thickness / 2, height / 2, thickness, height * 4, wall),
        Bodies.rectangle(width + thickness / 2, height / 2, thickness, height * 4, wall),
      ])

      const pairs: { body: Matter.Body; element: HTMLImageElement }[] = []

      const spawn = (index: number) => {
        const radius = size * HIT_RADIUS_RATIO
        const x = radius + Math.random() * (width - radius * 2)
        const body = Bodies.circle(x, -size - Math.random() * size, radius, {
          restitution: 0.35,
          friction: 0.08,
          frictionAir: 0.005,
          density: 0.002,
        })
        Body.setAngle(body, Math.random() * Math.PI * 2)
        Body.setAngularVelocity(body, (Math.random() - 0.5) * 0.15)
        Composite.add(engine.world, body)

        const element = document.createElement('img')
        element.src = BLOBS[index % BLOBS.length]
        element.alt = ''
        element.draggable = false
        element.decoding = 'async'
        element.className = 'absolute bottom-0 left-0 select-none will-change-transform'
        element.style.width = element.style.height = `${size}px`
        container.appendChild(element)
        elements.push(element)
        pairs.push({ body, element })
      }

      // 바닥 기준으로 배치해 연출이 끝난 뒤 창 높이가 바뀌어도 블롭이 바닥에 붙어 있게 한다
      const draw = () => {
        for (const { body, element } of pairs) {
          const tx = body.position.x - size / 2
          const ty = body.position.y - height + size / 2
          element.style.transform = `translate3d(${tx}px, ${ty}px, 0) rotate(${body.angle}rad)`
        }
      }

      // 실제 시계가 아니라 시뮬레이션이 진행한 시간으로 잰다.
      // 백그라운드 탭에서는 rAF 가 멈추므로, 돌아왔을 때 연출이 건너뛰어지지 않고 그 자리에서 이어진다.
      let simTime = 0
      let last: number | null = null
      let accumulator = 0
      let spawned = 0

      const tick = (now: number) => {
        // 프레임 간격이 크게 벌어져도 한 번에 너무 많이 계산하지 않도록 잘라낸다
        accumulator += last === null ? STEP_MS : Math.min(now - last, 100)
        last = now
        while (accumulator >= STEP_MS) {
          while (spawned < count && spawned * SPAWN_INTERVAL_MS <= simTime) spawn(spawned++)
          Engine.update(engine, STEP_MS)
          accumulator -= STEP_MS
          simTime += STEP_MS
        }
        draw()

        const settled = spawned === count && pairs.every(({ body }) => body.isSleeping)
        if (settled || simTime > MAX_DURATION_MS) {
          for (const element of elements) element.classList.remove('will-change-transform')
          Engine.clear(engine)
          return
        }
        frame = requestAnimationFrame(tick)
      }
      frame = requestAnimationFrame(tick)
    })

    return () => {
      cancelled = true
      cancelAnimationFrame(frame)
      for (const element of elements) element.remove()
    }
  }, [])

  return (
    <div ref={containerRef} aria-hidden='true' className='pointer-events-none absolute inset-0 -z-10 overflow-hidden' />
  )
}
