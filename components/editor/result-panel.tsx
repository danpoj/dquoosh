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
        className={cn('flex h-14 min-w-0 flex-1 items-stretch transition-opacity', pending && result && 'opacity-60')}
      >
        {/* 오른쪽 끝이 화살촉 모양인 비율 배지. 크기 상자 위에 겹쳐 놓는다 */}
        <div className='relative z-10 flex w-28 shrink-0 items-center justify-center gap-0.5 rounded-l-[5px] bg-sky-500 pr-3 text-white [clip-path:polygon(0_0,calc(100%-14px)_0,100%_50%,calc(100%-14px)_100%,0_100%)]'>
          {ratio === null ? (
            <span className='text-3xl font-bold'>—</span>
          ) : (
            <>
              {ratio >= 0 ? (
                <IconArrowDown aria-label='감소' className='size-5 text-white/80' stroke={2} />
              ) : (
                <IconArrowUp aria-label='증가' className='size-5 text-white/80' stroke={2} />
              )}
              <span className='text-4xl leading-none font-extrabold tabular-nums [text-shadow:0_2px_4px_rgb(0_0_0/0.25)]'>
                {Math.abs(ratio)}
              </span>
              <span className='self-start pt-1.5 text-sm font-normal'>%</span>
            </>
          )}
        </div>
        <div className='-ml-4 flex min-w-0 flex-1 items-center rounded-r-[5px] border border-white/10 bg-black/40 pr-3 pl-7 backdrop-blur-sm'>
          {error ? (
            <p role='alert' className='text-xs font-normal text-destructive'>
              {error}
            </p>
          ) : (
            <p className='flex items-center gap-1.5 text-lg font-normal text-white tabular-nums'>
              {pending && <Spinner className='size-4' />}
              {size !== undefined ? <SizeText bytes={size} /> : pending ? '압축 중…' : '—'}
            </p>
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

/** "110 KB"의 숫자는 흰색, 단위는 파란색으로 나눠 그린다 */
function SizeText({ bytes }: { bytes: number }) {
  const [value, unit] = formatBytes(bytes).split(' ')
  return (
    <span>
      {value} <span className='text-sky-400'>{unit}</span>
    </span>
  )
}
