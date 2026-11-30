import { ImagePlus, MousePointer2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Stickers } from './stickers'

const HEADLINE = '아무데나 콕!'
const HEADLINE_COLORS = ['#FF4D8D', '#FFD60A', '#22D3EE', '#B8F35A', '#9B7BFF', '#FF8A3D']
const MARQUEE = ['PNG', 'JPG', 'WEBP', 'AVIF', 'GIF', '드래그', '드롭', '슈욱']

const GRAIN =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")"

export function UploadZone({ onFiles }: { onFiles: (files: File[]) => void }) {
  return (
    <label
      data-playful
      className='group relative isolate flex min-h-dvh w-full cursor-pointer items-center justify-center overflow-hidden bg-[#FFF6E5] text-[#111] select-none has-[:focus-visible]:ring-8 has-[:focus-visible]:ring-[#111] has-[:focus-visible]:ring-inset'
    >
      <input
        type='file'
        accept='image/*'
        multiple
        className='sr-only'
        onChange={(e) => {
          onFiles(Array.from(e.currentTarget.files ?? []))
          e.currentTarget.value = ''
        }}
      />

      {/* 둥실둥실 떠다니는 색 덩어리 */}
      <div aria-hidden className='pointer-events-none absolute inset-0 -z-10'>
        <div className='animate-blob-a absolute -top-[15%] -left-[10%] size-[55vmax] rounded-full bg-[#FF7AB6] opacity-60 mix-blend-multiply blur-3xl' />
        <div className='animate-blob-b absolute -top-[20%] -right-[15%] size-[50vmax] rounded-full bg-[#7DE3F4] opacity-70 mix-blend-multiply blur-3xl' />
        <div className='animate-blob-c absolute -bottom-[25%] left-[15%] size-[55vmax] rounded-full bg-[#FFE066] opacity-70 mix-blend-multiply blur-3xl' />
        <div className='animate-blob-b absolute -right-[10%] -bottom-[20%] size-[40vmax] rounded-full bg-[#B79CFF] opacity-60 mix-blend-multiply blur-3xl [animation-direction:reverse]' />
      </div>

      {/* 도트 그리드 + 노이즈 */}
      <div
        aria-hidden
        className='pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(#1111111f_1.5px,transparent_1.5px)] bg-size-[22px_22px]'
      />
      <div
        aria-hidden
        className='pointer-events-none absolute inset-0 -z-10 opacity-25 mix-blend-multiply'
        style={{ backgroundImage: GRAIN }}
      />

      <Marquee className='top-[5%] -rotate-3 bg-[#111] text-[#FFD60A]' />
      <Marquee className='bottom-[5%] rotate-2 bg-[#FFD60A] text-[#111]' reverse />

      <Stickers />

      <div className='relative z-10 flex flex-col items-center gap-5 px-4 text-center'>
        <span className='font-fun -rotate-6 rounded-full border-[3px] border-[#111] bg-[#111] px-4 py-1 text-lg text-[#FFD60A] shadow-[4px_4px_0_#FF4D8D]'>
          ✦ dquoosh ✦
        </span>

        <div className='animate-bounce'>
          <div className='grid size-24 place-items-center rounded-full border-4 border-[#111] bg-[#FFD60A] shadow-[6px_6px_0_#111] transition-transform duration-300 ease-[cubic-bezier(.34,1.56,.64,1)] group-hover:scale-115 group-hover:rotate-12 group-active:scale-90 md:size-28'>
            <ImagePlus className='size-11 md:size-13' strokeWidth={2.5} />
          </div>
        </div>

        <h1
          aria-label={HEADLINE}
          className='font-fun text-[clamp(3.5rem,12vw,9.5rem)] leading-none tracking-tight [paint-order:stroke_fill] [text-shadow:6px_6px_0_#111] [-webkit-text-stroke:0.09em_#111]'
        >
          {Array.from(HEADLINE).map((char, i) => (
            <span
              key={i}
              aria-hidden
              className='animate-wave inline-block'
              style={{ animationDelay: `${i * 0.09}s`, color: HEADLINE_COLORS[i % HEADLINE_COLORS.length] }}
            >
              {char === ' ' ? ' ' : char}
            </span>
          ))}
        </h1>

        <p className='font-fun flex rotate-1 items-center gap-2 rounded-full border-[3px] border-[#111] bg-white px-5 py-2 text-lg shadow-[4px_4px_0_#111] md:text-2xl'>
          <MousePointer2 className='size-5 fill-[#22D3EE] md:size-6' />
          아니면 이미지를 휘익~ 끌어다 놓기
        </p>
        <p className='text-sm text-[#111]/70 md:text-base'>여러 장도 한 번에 OK · PNG, JPG, WEBP, AVIF, GIF</p>
      </div>
    </label>
  )
}

function Marquee({ className, reverse }: { className?: string; reverse?: boolean }) {
  const items = [...MARQUEE, ...MARQUEE]
  return (
    <div
      aria-hidden
      className={cn(
        'pointer-events-none absolute -left-[10%] w-[120%] overflow-hidden border-y-[3px] border-[#111] py-2',
        className,
      )}
    >
      <div className={cn('animate-marquee flex w-max', reverse && '[animation-direction:reverse]')}>
        {[0, 1].map((half) => (
          <div key={half} className='font-fun flex shrink-0 items-center text-xl md:text-2xl'>
            {items.map((item, i) => (
              <span key={i} className='flex items-center'>
                <span className='px-4'>{item}</span>
                <span>✦</span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
