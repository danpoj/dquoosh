import { ThemeToggle } from '@/components/theme-toggle'
import { FallingBlobs } from './falling-blobs'
import { PatternBackground } from './pattern-background'

const FEATURES = [
  {
    title: '가볍게',
    blob: '/blobs/blob-blue.svg',
    description: '이미지가 작을수록 로딩이 빨라져요. 높은 화질은 그대로 지키면서 파일 크기를 줄여 드려요.',
  },
  {
    title: '간단하게',
    blob: '/blobs/blob-green.svg',
    description: '이미지를 열고, 차이를 비교한 뒤, 바로 저장하세요. 설정을 직접 조절하면 더 작게 만들 수도 있어요.',
  },
  {
    title: '안전하게',
    blob: '/blobs/blob-orange.svg',
    description: '모든 작업이 내 기기 안에서 이루어져요. 이미지는 어디에도 업로드되지 않아요.',
  },
]

export function UploadZone({ onFiles }: { onFiles: (files: File[]) => void }) {
  return (
    <main id='main' className='h-dvh w-full overflow-hidden bg-background text-foreground'>
      <div className='relative isolate flex size-full items-center justify-center'>
        <PatternBackground />
        <FallingBlobs />
        <div className='absolute top-4 right-4 sm:top-6 sm:right-6'>
          <ThemeToggle />
        </div>

        <div className='flex flex-col items-center gap-12 px-4 md:flex-row-reverse md:gap-16'>
          <div className='flex flex-col items-center gap-2'>
            <div className='flex items-center gap-2'>
              <img src='/brand.svg' alt='' fetchPriority='high' className='size-16 lg:size-20' />
              <p translate='no' className='mt-3 text-3xl font-semibold lg:text-4xl tracking-tight'>
                dquoosh
              </p>
            </div>
            <label className='group cursor-pointer border border-foreground/15 bg-foreground/5 px-7 py-3.5 text-xs font-normal tracking-[0.35em] text-foreground/80 uppercase transition-colors hover:border-foreground/40 hover:bg-foreground/10 hover:text-foreground has-[input:focus-visible]:ring-[3px] has-[input:focus-visible]:ring-ring/50'>
              <input
                type='file'
                name='images'
                accept='image/*'
                multiple
                className='sr-only'
                onChange={(e) => {
                  onFiles(Array.from(e.currentTarget.files ?? []))
                  e.currentTarget.value = ''
                }}
              />
              클릭하거나 이미지 드래그하기
            </label>
          </div>

          <ul className='flex max-w-xs flex-col gap-5 md:pr-4 lg:max-w-sm lg:gap-6'>
            {FEATURES.map(({ title, blob, description }) => (
              <li key={title}>
                <div className='flex items-center gap-2'>
                  <img src={blob} alt='' className='size-5 lg:size-6 xl:size-7 2xl:size-8' />
                  <p className='text-base font-black lg:text-lg xl:text-xl 2xl:text-2xl'>{title}</p>
                </div>
                <p className='mt-2 text-sm font-bold break-keep text-muted-foreground lg:text-base'>{description}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </main>
  )
}
