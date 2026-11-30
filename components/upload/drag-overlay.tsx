import { ImageDown } from 'lucide-react'
import { cn } from '@/lib/utils'

const TEXT = '놓아줘!'

export function DragOverlay({ visible }: { visible: boolean }) {
  return (
    <div
      aria-hidden={!visible}
      data-playful
      className={cn(
        'pointer-events-none fixed inset-0 z-50 overflow-hidden transition-opacity duration-200',
        visible ? 'opacity-100' : 'opacity-0',
      )}
    >
      <div className='absolute inset-0 bg-[#6D3BFF]/85 backdrop-blur-md' />

      {/* 회전하는 햇살 */}
      <div className='animate-spin-slow absolute top-1/2 left-1/2 size-[220vmax] -translate-1/2 bg-[repeating-conic-gradient(#ffffff1a_0deg_8deg,transparent_8deg_16deg)]' />

      {/* 행진하는 점선 테두리 */}
      <svg className='absolute inset-3 h-[calc(100%-1.5rem)] w-[calc(100%-1.5rem)] md:inset-6 md:h-[calc(100%-3rem)] md:w-[calc(100%-3rem)]'>
        <rect
          width='100%'
          height='100%'
          rx='36'
          fill='none'
          stroke='#FFD60A'
          strokeWidth='14'
          strokeDasharray='28 18'
          strokeLinecap='round'
          className='animate-march'
        />
      </svg>

      <div
        className={cn(
          'absolute inset-0 flex flex-col items-center justify-center gap-6 transition-transform duration-500 ease-[cubic-bezier(.34,1.56,.64,1)]',
          visible ? 'scale-100' : 'scale-50',
        )}
      >
        <div className='animate-bounce'>
          <div className='grid size-28 place-items-center rounded-full border-4 border-[#111] bg-white shadow-[8px_8px_0_#111] md:size-36'>
            <ImageDown className='size-14 text-[#6D3BFF] md:size-18' strokeWidth={2.5} />
          </div>
        </div>
        <p className='font-fun animate-wobble text-[clamp(4rem,14vw,11rem)] leading-none text-[#FFD60A] [paint-order:stroke_fill] [text-shadow:8px_8px_0_#111] [-webkit-text-stroke:0.09em_#111]'>
          {TEXT}
        </p>
        <p className='font-fun rounded-full border-[3px] border-[#111] bg-white px-5 py-2 text-lg text-[#111] shadow-[4px_4px_0_#111] md:text-2xl'>
          이미지만 쏙쏙 골라 담을게요
        </p>
      </div>
    </div>
  )
}
