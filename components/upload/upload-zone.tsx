import { BrandLogo } from '@/components/brand-logo'
import { useI18n } from '@/components/i18n-provider'
import { SettingsDrawer } from '@/components/settings-drawer'
import { cn } from '@/lib/utils'
import { FallingBlobs } from './falling-blobs'
import { PatternBackground } from './pattern-background'
import { UploadButton } from './upload-button'

export function UploadZone({ onFiles }: { onFiles: (files: File[]) => void }) {
  const { t, locale } = useI18n()
  const ko = locale === 'ko'

  return (
    <main id='main' className='h-dvh w-full overflow-hidden bg-background text-foreground'>
      <h1 className='sr-only'>{t.meta.heading}</h1>
      <div className='relative isolate flex size-full items-center justify-center'>
        <PatternBackground />
        <FallingBlobs />
        <div className='absolute top-4 right-4 flex gap-2 sm:top-6 sm:right-6'>
          <SettingsDrawer />
        </div>

        <div className='flex flex-col items-center px-4'>
          <div className='flex items-center gap-2'>
            <a href='https://danpoj.site/' target='_blank' rel='noopener noreferrer' aria-label='danpoj.site'>
              <BrandLogo priority className='size-16 lg:size-20' />
            </a>
            <div className='mt-3 flex flex-col'>
              <p translate='no' className='text-3xl font-bold tracking-tight text-foreground lg:text-4xl'>
                dquoosh
              </p>
              <p className='text-sm font-semibold tracking-tight text-foreground/70 lg:text-base'>{t.upload.title}</p>
            </div>
          </div>

          <div className='mt-6 flex'>
            <UploadButton onFiles={onFiles} />
          </div>

          <p className={cn('mt-4 max-w-md text-center text-xs text-foreground/50', ko && 'break-keep')}>
            {t.upload.privacy}
          </p>
        </div>
      </div>
    </main>
  )
}
