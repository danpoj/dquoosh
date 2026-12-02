import { IconArrowDown } from '@tabler/icons-react'
import { useI18n } from '@/components/i18n-provider'
import { CornerMarks } from './corner-marks'

const BLOBS = [
  { src: '/blobs/blob-purple.svg', size: 'size-8 sm:size-10' },
  { src: '/blobs/blob-green.svg', size: 'size-10 sm:size-12' },
  { src: '/blobs/blob-blue.svg', size: 'size-16 sm:size-20', center: true },
  { src: '/blobs/blob-orange.svg', size: 'size-10 sm:size-12' },
  { src: '/blobs/blob-red.svg', size: 'size-8 sm:size-10' },
]

const CORNER_BLOBS = [
  { src: '/blobs/blob-orange.svg', className: '-top-6 -left-6 rotate-12' },
  { src: '/blobs/blob-green.svg', className: '-top-6 -right-6 -rotate-45' },
  { src: '/blobs/blob-purple.svg', className: '-bottom-6 -left-6 rotate-90' },
  { src: '/blobs/blob-red.svg', className: '-right-6 -bottom-6 -rotate-12' },
]

export function DragOverlay({ visible }: { visible: boolean }) {
  const { t } = useI18n()
  if (!visible) return null

  return (
    <div
      aria-hidden='true'
      className='pointer-events-none fixed inset-0 z-50 bg-background/85 p-4 backdrop-blur-sm motion-safe:animate-in motion-safe:fade-in-0 sm:p-6'
    >
      <div className='relative flex size-full flex-col items-center justify-center gap-7 border border-dashed border-foreground/25'>
        <div className='absolute inset-0 overflow-hidden'>
          {CORNER_BLOBS.map(({ src, className }) => (
            <img
              key={className}
              src={src}
              alt=''
              draggable={false}
              className={`absolute size-14 opacity-20 select-none motion-safe:animate-in motion-safe:fade-in-0 motion-safe:zoom-in-50 motion-safe:duration-500 ${className}`}
            />
          ))}
        </div>
        <CornerMarks className='size-5' />

        <div className='flex items-end gap-2 sm:gap-3'>
          {BLOBS.map(({ src, size, center }, i) => (
            <span
              key={src}
              className='motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-4 motion-safe:zoom-in-75 motion-safe:fill-mode-both motion-safe:duration-300'
              style={{ animationDelay: `${i * 50}ms` }}
            >
              <span
                className={`relative flex items-center justify-center motion-safe:animate-blob-bob ${size}`}
                style={{ animationDelay: `${i * 150}ms` }}
              >
                <img src={src} alt='' draggable={false} className='size-full select-none' />
                {center && <IconArrowDown className='absolute size-7 text-white sm:size-8' stroke={2.25} />}
              </span>
            </span>
          ))}
        </div>

        <div className='flex flex-col items-center gap-2'>
          <p className='text-lg font-semibold tracking-tight sm:text-xl'>{t.upload.drop}</p>
        </div>
      </div>
    </div>
  )
}
