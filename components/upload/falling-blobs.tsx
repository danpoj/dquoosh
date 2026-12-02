'use client'

import { useEffect, useRef } from 'react'

const BLOBS = [
  '/blobs/blob-blue.svg',
  '/blobs/blob-green.svg',
  '/blobs/blob-orange.svg',
  '/blobs/blob-purple.svg',
  '/blobs/blob-red.svg',
]

const SPAWN_INTERVAL_MS = 45
const MAX_DURATION_MS = 15_000
const HIT_RADIUS_RATIO = 0.43
const BLOB_SIZE = 96
const GRAVITY = 2.2
const STEP_MS = 1000 / 60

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
      const { default: Matter } = await import('matter-js')
      if (cancelled) return
      const { Engine, Bodies, Body, Composite } = Matter

      const width = container.clientWidth
      const height = container.clientHeight
      const size = BLOB_SIZE
      const count = Math.min(Math.max(Math.round((0.2 * width * height) / (size * size)), 12), 90)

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

      const pairs: {
        body: Matter.Body
        element: HTMLImageElement
        prevX: number
        prevY: number
        prevAngle: number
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

      const draw = (alpha: number) => {
        for (const pair of pairs) {
          const { body, element } = pair
          const resting = body.isSleeping && pair.prevX === body.position.x && pair.prevY === body.position.y
          if (resting && pair.rested) continue
          pair.rested = resting
          const x = pair.prevX + (body.position.x - pair.prevX) * alpha
          const y = pair.prevY + (body.position.y - pair.prevY) * alpha
          const angle = pair.prevAngle + (body.angle - pair.prevAngle) * alpha
          element.style.transform = `translate3d(${x - size / 2}px, ${y - height + size / 2}px, 0) rotate(${angle}rad)`
        }
      }

      let simTime = 0
      let last: number | null = null
      let accumulator = 0
      let spawned = 0

      const tick = (now: number) => {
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
