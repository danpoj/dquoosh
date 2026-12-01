'use client'

import { IconArrowDown, IconArrowUp, IconDownload } from '@tabler/icons-react'
import { Spinner } from '@/components/ui/spinner'
import type { CompressResult } from '@/hooks/use-compressed-image'
import { formatBytes } from '@/lib/format'
import { cn } from '@/lib/utils'

type Props = {
  originalSize: number
  baseName: string
  result: CompressResult | undefined
  pending: boolean
  error: string | undefined
  className?: string
}

const DOWNLOAD_LABEL = '변환된 이미지 다운로드'

/** 물결 모양 배경 위에 아이콘만 올린 다운로드 버튼. 링크와 비활성 버튼이 같은 모양을 쓴다 */
const downloadClassName = cn(
  'flex size-16 shrink-0 items-center justify-center bg-[url(/blobs/blob-blue.svg)] bg-contain bg-center bg-no-repeat text-white outline-none',
  'transition-[transform,opacity,filter] motion-safe:hover:scale-105 motion-safe:hover:-rotate-6 active:scale-95',
  'focus-visible:ring-[3px] focus-visible:ring-ring/50',
  'aria-disabled:pointer-events-none aria-disabled:opacity-40 aria-disabled:grayscale',
)

export function ResultPanel({ originalSize, baseName, result, pending, error, className }: Props) {
  const size = result?.blob.size
  const ratio = size === undefined ? null : Math.round((1 - size / originalSize) * 100)
  const ready = result && !pending

  return (
    <section aria-label='변환 결과' className={cn('flex items-center gap-3 border bg-background p-3', className)}>
      <div
        aria-live='polite'
        aria-busy={pending}
        className={cn('flex min-w-0 flex-1 items-stretch transition-opacity', pending && result && 'opacity-60')}
      >
        <div className='flex w-24 shrink-0 items-center justify-center gap-0.5 bg-foreground py-3 text-background'>
          {ratio === null ? (
            <span className='text-2xl font-semibold'>—</span>
          ) : (
            <>
              {ratio >= 0 ? (
                <IconArrowDown aria-label='감소' className='size-4' stroke={2.5} />
              ) : (
                <IconArrowUp aria-label='증가' className='size-4' stroke={2.5} />
              )}
              <span className='text-2xl font-semibold tabular-nums'>{Math.abs(ratio)}</span>
              <span className='self-start pt-1 text-[11px]'>%</span>
            </>
          )}
        </div>
        <div className='flex min-w-0 flex-col justify-center gap-1 px-3'>
          {error ? (
            <p role='alert' className='text-xs font-normal text-destructive'>
              {error}
            </p>
          ) : (
            <>
              <p className='flex items-center gap-1.5 text-sm font-semibold tabular-nums'>
                {pending && <Spinner className='size-3.5' />}
                {size !== undefined ? formatBytes(size) : pending ? '압축 중…' : '—'}
              </p>
              <p className='truncate font-mono text-[11px] font-normal text-muted-foreground tabular-nums'>
                원본 {formatBytes(originalSize)}
                {result && result.width > 0 && ` · ${result.width}×${result.height}`}
              </p>
            </>
          )}
        </div>
      </div>

      {ready ? (
        <a
          href={result.url}
          download={`${baseName}.${result.extension}`}
          aria-label={DOWNLOAD_LABEL}
          className={downloadClassName}
        >
          <IconDownload className='size-6' stroke={2.25} />
        </a>
      ) : (
        <button type='button' aria-label={DOWNLOAD_LABEL} aria-disabled='true' className={downloadClassName}>
          <IconDownload className='size-6' stroke={2.25} />
        </button>
      )}
    </section>
  )
}
