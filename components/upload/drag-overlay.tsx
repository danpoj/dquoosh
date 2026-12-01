import { IconArrowDown } from '@tabler/icons-react'
import { CornerMarks } from './corner-marks'

export function DragOverlay({ visible }: { visible: boolean }) {
  if (!visible) return null

  return (
    <div
      aria-hidden='true'
      className='pointer-events-none fixed inset-0 z-50 bg-background/85 p-4 backdrop-blur-sm motion-safe:animate-in motion-safe:fade-in-0 sm:p-6'
    >
      <div className='relative flex size-full flex-col items-center justify-center gap-5 border border-foreground/30'>
        <CornerMarks className='size-5' />
        <span className='flex size-14 items-center justify-center bg-foreground text-background'>
          <IconArrowDown className='size-6' stroke={1.75} />
        </span>
        <p className='text-2xl font-semibold tracking-tight sm:text-3xl'>여기에 놓아 추가하기</p>
        <p className='font-mono text-[11px] font-normal tracking-[0.2em] text-muted-foreground uppercase'>
          Release to Upload
        </p>
      </div>
    </div>
  )
}
