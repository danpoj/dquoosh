'use client'

import { IconArrowDown, IconArrowUp, IconDownload, IconFileZip, IconPhoto } from '@tabler/icons-react'
import { useI18n } from '@/components/i18n-provider'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Spinner } from '@/components/ui/spinner'
import type { CompressResult } from '@/hooks/use-compressed-image'
import { saveUrl, type DownloadAllProgress } from '@/hooks/use-download-all'
import { isCompressErrorCode } from '@/lib/compress/protocol'
import { formatBytesParts } from '@/lib/format'
import { cn } from '@/lib/utils'

type Props = {
  originalSize: number
  baseName: string
  result: CompressResult | undefined
  pending: boolean
  error: string | undefined
  imageCount: number
  downloadAllProgress: DownloadAllProgress | null
  onDownloadAll: () => void
  className?: string
}

type Tone = 'shrank' | 'same' | 'grew'

const TONE: Record<Tone, { badge: string; unit: string }> = {
  shrank: { badge: 'bg-sky-500', unit: 'text-sky-600 dark:text-sky-400' },
  same: { badge: 'bg-neutral-500', unit: 'text-neutral-500 dark:text-neutral-400' },
  grew: { badge: 'bg-red-500', unit: 'text-red-600 dark:text-red-400' },
}

const downloadClassName = cn(
  'flex size-16 shrink-0 cursor-pointer items-center justify-center bg-[url(/blobs/blob-blue.svg)] bg-contain bg-center bg-no-repeat text-white outline-none',
  'transition-transform hover:scale-110 active:scale-95 data-popup-open:scale-110',
  'focus-visible:ring-[3px] focus-visible:ring-ring/50',
)

export function ResultPanel({
  originalSize,
  baseName,
  result,
  pending,
  error,
  imageCount,
  downloadAllProgress,
  onDownloadAll,
  className,
}: Props) {
  const { t, format, plural } = useI18n()
  const size = result?.blob.size
  const ratio = size === undefined ? null : Math.round((1 - size / originalSize) * 100)
  const ready = result && !pending
  const tone: Tone = ratio === null || ratio > 0 ? 'shrank' : ratio === 0 ? 'same' : 'grew'
  const shimmer = pending && 'shimmer text-white/40'

  return (
    <section aria-label={t.result.label} className={cn('flex items-center gap-3 max-sm:justify-end', className)}>
      <div aria-live='polite' aria-busy={pending} className='flex h-12 min-w-0 flex-1 max-sm:flex-none'>
        <div
          className={cn(
            'relative z-10 flex shrink-0 items-center justify-center gap-0.5 rounded-l-[5px] pr-6 pl-2 text-white transition-colors [clip-path:polygon(0_0,calc(100%-14px)_0,100%_50%,calc(100%-14px)_100%,0_100%)]',
            TONE[tone].badge,
          )}
        >
          {ratio === null ? (
            <span className={cn('text-3xl font-bold', shimmer)}>—</span>
          ) : (
            <>
              {ratio >= 0 ? (
                <IconArrowDown
                  aria-label={t.result.decreased}
                  className={cn('size-5 stroke-3', pending && 'text-white/40')}
                  stroke={2}
                />
              ) : (
                <IconArrowUp
                  aria-label={t.result.increased}
                  className={cn('size-5 stroke-3', pending && 'text-white/40')}
                  stroke={2}
                />
              )}
              <span
                className={cn(
                  'text-3xl leading-none font-extrabold tabular-nums',
                  shimmer || '[text-shadow:0_2px_4px_rgb(0_0_0/0.25)]',
                )}
              >
                {Math.abs(ratio)}
              </span>
              <span className={cn('self-start pt-1.5 text-sm font-black', shimmer)}>%</span>
            </>
          )}
        </div>
        <div className='-ml-4 flex min-w-0 flex-1 items-center rounded-r-[5px] border bg-background/60 pr-3 pl-7 backdrop-blur-sm'>
          {error ? (
            <p role='alert' className='text-xs font-normal text-destructive'>
              {isCompressErrorCode(error) ? t.errors[error] : error}
            </p>
          ) : (
            <p className={cn('font-bold text-foreground tabular-nums', pending && 'shimmer text-foreground/40')}>
              {size !== undefined ? <SizeText bytes={size} tone={tone} /> : pending ? t.result.compressing : '—'}
            </p>
          )}
        </div>
      </div>

      <DropdownMenu>
        <DropdownMenuTrigger aria-label={t.result.download} className={downloadClassName}>
          {downloadAllProgress ? <Spinner className='size-6' /> : <IconDownload className='size-6' stroke={2.25} />}
        </DropdownMenuTrigger>
        <DropdownMenuContent side='top' align='end' sideOffset={8} className='w-auto'>
          <DropdownMenuItem
            disabled={!ready}
            onClick={() => result && saveUrl(result.url, `${baseName}.${result.extension}`)}
          >
            <IconPhoto />
            {t.result.downloadCurrent}
          </DropdownMenuItem>
          <DropdownMenuItem disabled={downloadAllProgress !== null} onClick={onDownloadAll}>
            <IconFileZip />
            {downloadAllProgress ? (
              <span className='tabular-nums'>{format(t.result.zipping, downloadAllProgress)}</span>
            ) : (
              <>
                {t.result.downloadAll}
                <span className='ml-auto pl-3 text-xs text-muted-foreground tabular-nums'>
                  {plural(t.result.zipCount, imageCount)}
                </span>
              </>
            )}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </section>
  )
}

function SizeText({ bytes, tone }: { bytes: number; tone: Tone }) {
  const { locale } = useI18n()
  const [value, unit] = formatBytesParts(bytes, locale)
  return (
    <span>
      {value} <span className={TONE[tone].unit}>{unit}</span>
    </span>
  )
}
