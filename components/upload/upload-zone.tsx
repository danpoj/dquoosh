import { BrandLogo } from '@/components/brand-logo'
import { useI18n } from '@/components/i18n-provider'
import { SettingsDrawer } from '@/components/settings-drawer'
import { cn } from '@/lib/utils'
import { FallingBlobs } from './falling-blobs'
import { PatternBackground } from './pattern-background'
import { UploadButton } from './upload-button'

const FEATURES = [
  { key: 'light', blob: '/blobs/blob-blue.svg' },
  { key: 'simple', blob: '/blobs/blob-green.svg' },
  { key: 'safe', blob: '/blobs/blob-orange.svg' },
] as const

export function UploadZone({ onFiles }: { onFiles: (files: File[]) => void }) {
  const { t, locale } = useI18n()

  return (
    <main id='main' className='h-dvh w-full overflow-hidden bg-background text-foreground'>
      <h1 className='sr-only'>{t.meta.heading}</h1>
      <div className='relative isolate flex size-full items-center justify-center'>
        <PatternBackground />
        <FallingBlobs />
        <div className='absolute top-4 right-4 flex gap-2 sm:top-6 sm:right-6'>
          <SettingsDrawer />
        </div>

        <div className='flex flex-col items-center gap-12 px-4 md:flex-row-reverse md:gap-16'>
          <div className='flex flex-col items-center gap-4'>
            <div className='flex items-center gap-2'>
              <a href='https://danpoj.site/' target='_blank' rel='noopener noreferrer' aria-label='danpoj.site'>
                <BrandLogo priority className='size-16 lg:size-20' />
              </a>
              <p translate='no' className='mt-3 text-3xl font-bold tracking-tight text-foreground lg:text-4xl'>
                dquoosh
              </p>
            </div>
            <UploadButton onFiles={onFiles} />
          </div>

          <ul className='flex max-w-xs flex-col gap-5 md:pr-4 lg:max-w-sm lg:gap-6'>
            {FEATURES.map(({ key, blob }) => (
              <li key={key}>
                <div className='flex items-center gap-2'>
                  <img src={blob} alt='' className='size-5 lg:size-6 xl:size-7 2xl:size-8' />
                  <p className='text-base font-bold tracking-tight text-foreground lg:text-lg xl:text-xl 2xl:text-2xl'>
                    {t.upload.features[key].title}
                  </p>
                </div>
                <p
                  className={cn(
                    'mt-1.5 text-sm leading-relaxed font-medium text-foreground/70 lg:text-base',
                    locale === 'ko' && 'break-keep',
                  )}
                >
                  {t.upload.features[key].description}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </main>
  )
}
