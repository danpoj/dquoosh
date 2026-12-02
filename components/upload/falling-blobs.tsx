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

    const start = async () => {
      // 물리 엔진은 이 연출에만 쓰이므로 첫 화면 번들에서 빼고 필요할 때 불러온다
      const { default: Matter } = await import('matter-js')
      if (cancelled) return
      const { Engine, Bodies, Body, Composite } = Matter

      const width = container.clientWidth
      const height = container.clientHeight
      const size = BLOB_SIZE
      const count = Math.min(Math.max(Math.round((0.2 * width * height) / (size * size)), 12), 90)

      // 애니메이션 도중에 DOM 삽입·레이어 생성·이미지 디코드가 끼어들지 않도록 블롭 요소를 미리 다 만들어 둔다.
      // 떨어지기 전까지는 화면 위쪽 바깥에 숨겨 둔다.
      const hidden = `translate3d(0, ${-height - size * 2}px, 0)`
      for (let i = 0; i < count; i++) {
        const element = document.createElement('img')
        element.src = BLOBS[i % BLOBS.length]
        element.alt = ''
        element.draggable = false
        element.className = 'absolute bottom-0 left-0 select-none will-change-transform'
        element.style.width = element.style.height = `${size}px`
        element.style.transform = hidden
        elements.push(element)
      }
      container.append(...elements)
      await Promise.allSettled(elements.map((element) => element.decode()))
      if (cancelled) return

      const engine = Engine.create({ enableSleeping: true, gravity: { x: 0, y: GRAVITY } })
      const wall = { isStatic: true, friction: 0.4 }
      const thickness = 200
      Composite.add(engine.world, [
        Bodies.rectangle(width / 2, height + thickness / 2, width + thickness * 2, thickness, wall),
        Bodies.rectangle(-thickness / 2, height / 2, thickness, height * 4, wall),
        Bodies.rectangle(width + thickness / 2, height / 2, thickness, height * 4, wall),
      ])

      // prev* 는 직전 물리 스텝의 상태. 화면에는 이전 스텝과 현재 스텝 사이를 보간해 그린다.
      const pairs: {
        body: Matter.Body
        element: HTMLImageElement
        prevX: number
        prevY: number
        prevAngle: number
        /** 잠든 상태로 최종 위치에 그려졌는지 */
        rested: boolean
      }[] = []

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
        pairs.push({
          body,
          element: elements[index],
          prevX: body.position.x,
          prevY: body.position.y,
          prevAngle: body.angle,
          rested: false,
        })
      }

      // 바닥 기준으로 배치해 연출이 끝난 뒤 창 높이가 바뀌어도 블롭이 바닥에 붙어 있게 한다.
      // alpha 는 직전 스텝에서 현재 스텝까지 진행한 비율(0~1). 화면 주사율과 물리 스텝이 어긋나도 매끄럽게 보이게 한다.
      const draw = (alpha: number) => {
        for (const pair of pairs) {
          const { body, element } = pair
          // 잠든 블롭은 최종 위치에 한 번 그린 뒤로는 건드리지 않는다
          const resting = body.isSleeping && pair.prevX === body.position.x && pair.prevY === body.position.y
          if (resting && pair.rested) continue
          pair.rested = resting
          const x = pair.prevX + (body.position.x - pair.prevX) * alpha
          const y = pair.prevY + (body.position.y - pair.prevY) * alpha
          const angle = pair.prevAngle + (body.angle - pair.prevAngle) * alpha
          element.style.transform = `translate3d(${x - size / 2}px, ${y - height + size / 2}px, 0) rotate(${angle}rad)`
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
          for (const pair of pairs) {
            pair.prevX = pair.body.position.x
            pair.prevY = pair.body.position.y
            pair.prevAngle = pair.body.angle
          }
          Engine.update(engine, STEP_MS)
          accumulator -= STEP_MS
          simTime += STEP_MS
        }

        const settled = spawned === count && pairs.every(({ body }) => body.isSleeping)
        if (settled || simTime > MAX_DURATION_MS) {
          // 마지막은 보간 없이 실제 최종 위치에 그린다
          draw(1)
          for (const element of elements) element.classList.remove('will-change-transform')
          Engine.clear(engine)
          return
        }
        draw(accumulator / STEP_MS)
        frame = requestAnimationFrame(tick)
      }
      frame = requestAnimationFrame(tick)
    }
    start()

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
