import type { CSSProperties, ReactNode } from 'react'
import { cn } from '@/lib/utils'

const INK = '#111'

const SHAPES = {
  star: <polygon points='50,6 62,36 95,38 69,59 78,92 50,73 22,92 31,59 5,38 38,36' fill='#FFD60A' />,
  heart: (
    <path
      d='M50 88C20 66 6 50 6 32 6 18 17 8 30 8c10 0 16 6 20 14 4-8 10-14 20-14 13 0 24 10 24 24 0 18-14 34-44 56Z'
      fill='#FF4D8D'
    />
  ),
  smiley: (
    <>
      <circle cx='50' cy='50' r='42' fill='#B8F35A' />
      <circle cx='36' cy='42' r='5' fill={INK} />
      <circle cx='64' cy='42' r='5' fill={INK} />
      <path d='M32 60q18 18 36 0' fill='none' />
    </>
  ),
  squiggle: (
    <>
      <path d='M8 55q12-30 24 0t24 0 24 0 16-6' fill='none' strokeWidth='16' />
      <path d='M8 55q12-30 24 0t24 0 24 0 16-6' fill='none' stroke='#9B7BFF' strokeWidth='8' />
    </>
  ),
  flower: (
    <>
      {[0, 72, 144, 216, 288].map((deg) => (
        <circle
          key={deg}
          cx={50 + 26 * Math.cos(((deg - 90) * Math.PI) / 180)}
          cy={50 + 26 * Math.sin(((deg - 90) * Math.PI) / 180)}
          r='19'
          fill='#FF8A3D'
        />
      ))}
      <circle cx='50' cy='50' r='15' fill='#FFD60A' />
    </>
  ),
  triangle: <polygon points='50,8 94,88 6,88' fill='#22D3EE' />,
  ring: (
    <>
      <circle cx='50' cy='50' r='42' fill='#3B82F6' />
      <circle cx='50' cy='50' r='17' fill='#FFF6E5' />
    </>
  ),
  bolt: <polygon points='58,4 18,56 46,56 38,96 82,40 54,40' fill='#FFD60A' />,
  sparkle: <path d='M50 4c4 32 14 42 46 46-32 4-42 14-46 46-4-32-14-42-46-46 32-4 42-14 46-46Z' fill='#fff' />,
  polaroid: (
    <>
      <rect x='10' y='6' width='80' height='88' rx='4' fill='#fff' />
      <rect x='18' y='14' width='64' height='54' fill='#7DD3FC' />
      <polygon points='18,68 40,42 54,56 64,46 82,68' fill='#4ADE80' />
      <circle cx='68' cy='28' r='7' fill='#FFD60A' />
    </>
  ),
} satisfies Record<string, ReactNode>

type Sticker = {
  shape: keyof typeof SHAPES
  left: string
  top: string
  size: number
  rotate: number
  duration: number
  delay: number
  desktopOnly?: boolean
}

const STICKERS: Sticker[] = [
  { shape: 'star', left: '7%', top: '16%', size: 96, rotate: -12, duration: 7, delay: 0 },
  { shape: 'heart', left: '83%', top: '14%', size: 84, rotate: 14, duration: 6, delay: -1 },
  { shape: 'smiley', left: '86%', top: '60%', size: 104, rotate: -8, duration: 8, delay: -2 },
  { shape: 'squiggle', left: '4%', top: '66%', size: 140, rotate: 10, duration: 9, delay: -3 },
  { shape: 'flower', left: '70%', top: '76%', size: 92, rotate: 0, duration: 7.5, delay: -1.5 },
  { shape: 'triangle', left: '17%', top: '42%', size: 64, rotate: 20, duration: 6.5, delay: -2.5, desktopOnly: true },
  { shape: 'ring', left: '62%', top: '20%', size: 58, rotate: 0, duration: 8.5, delay: -4, desktopOnly: true },
  { shape: 'bolt', left: '27%', top: '76%', size: 76, rotate: -16, duration: 5.5, delay: -0.5 },
  { shape: 'sparkle', left: '40%', top: '14%', size: 46, rotate: 0, duration: 4, delay: -1 },
  { shape: 'sparkle', left: '93%', top: '38%', size: 36, rotate: 20, duration: 4.5, delay: -2 },
  { shape: 'sparkle', left: '12%', top: '86%', size: 40, rotate: 10, duration: 5, delay: -3 },
  { shape: 'polaroid', left: '76%', top: '38%', size: 112, rotate: 8, duration: 9, delay: -2, desktopOnly: true },
  { shape: 'polaroid', left: '24%', top: '22%', size: 96, rotate: -10, duration: 8, delay: -5, desktopOnly: true },
]

export function Stickers() {
  return (
    <div aria-hidden className='pointer-events-none absolute inset-0'>
      {STICKERS.map((s, i) => (
        <div
          key={i}
          className={cn('absolute', s.desktopOnly && 'hidden md:block')}
          style={{ left: s.left, top: s.top, width: `clamp(${s.size * 0.55}px, ${s.size / 9}vw, ${s.size}px)` }}
        >
          <svg
            viewBox='0 0 100 100'
            className='animate-float w-full overflow-visible drop-shadow-[4px_4px_0_#111] transition-transform duration-500 group-hover:scale-110'
            style={
              {
                '--r': `${s.rotate}deg`,
                animationDuration: `${s.duration}s`,
                animationDelay: `${s.delay}s`,
              } as CSSProperties
            }
            stroke={INK}
            strokeWidth='5'
            strokeLinejoin='round'
            strokeLinecap='round'
          >
            {SHAPES[s.shape]}
          </svg>
        </div>
      ))}
    </div>
  )
}
