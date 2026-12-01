'use client'

import { IconArrowDown, IconArrowUp, IconDownload, IconFileZip, IconPhoto } from '@tabler/icons-react'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Spinner } from '@/components/ui/spinner'
import type { CompressResult } from '@/hooks/use-compressed-image'
import { saveUrl, type DownloadAllProgress } from '@/hooks/use-download-all'
import { formatBytes } from '@/lib/format'
import { cn } from '@/lib/utils'

type Props = {
  originalSize: number
  baseName: string
  result: CompressResult | undefined
  pending: boolean
  error: string | undefined
  imageCount: number
  /** 모든 이미지를 ZIP 으로 묶는 중이면 진행 상황, 아니면 null */
  downloadAllProgress: DownloadAllProgress | null
  onDownloadAll: () => void
  className?: string
}

type Tone = 'shrank' | 'same' | 'grew'

/** 용량 변화에 따른 배지 배경색과 단위 글자색 */
const TONE: Record<Tone, { badge: string; unit: string }> = {
  shrank: { badge: 'bg-sky-500', unit: 'text-sky-400' },
  same: { badge: 'bg-neutral-500', unit: 'text-neutral-400' },
  grew: { badge: 'bg-red-500', unit: 'text-red-400' },
}

/** 물결 모양 배경 위에 아이콘만 올린 다운로드 버튼. 누르면 위로 메뉴가 열린다 */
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
  const size = result?.blob.size
  const ratio = size === undefined ? null : Math.round((1 - size / originalSize) * 100)
  const ready = result && !pending
  // 줄었으면 파란색, 그대로(0%)면 회색, 오히려 커졌으면 빨간색
  const tone: Tone = ratio === null || ratio > 0 ? 'shrank' : ratio === 0 ? 'same' : 'grew'

  return (
    <section aria-label='변환 결과' className={cn('flex items-center gap-3 max-sm:justify-end', className)}>
      <div
        aria-live='polite'
        aria-busy={pending}
        className={cn('flex h-12 min-w-0 flex-1 transition-opacity max-sm:flex-none', pending && result && 'opacity-60')}
      >
        {/* 오른쪽 끝이 화살촉 모양인 비율 배지. 크기 상자 위에 겹쳐 놓는다 */}
        <div
          className={cn(
            'relative z-10 flex shrink-0 items-center justify-center gap-0.5 rounded-l-[5px] pr-6 pl-2 text-white transition-colors [clip-path:polygon(0_0,calc(100%-14px)_0,100%_50%,calc(100%-14px)_100%,0_100%)]',
            TONE[tone].badge,
          )}
        >
          {ratio === null ? (
            <span className='text-3xl font-bold'>—</span>
          ) : (
            <>
              {ratio >= 0 ? (
                <IconArrowDown aria-label='감소' className='size-5 stroke-3' stroke={2} />
              ) : (
                <IconArrowUp aria-label='증가' className='size-5 stroke-3' stroke={2} />
              )}
              <span className='text-3xl leading-none font-extrabold tabular-nums [text-shadow:0_2px_4px_rgb(0_0_0/0.25)]'>
                {Math.abs(ratio)}
              </span>
              <span className='self-start pt-1.5 text-sm font-black'>%</span>
            </>
          )}
        </div>
        <div className='-ml-4 flex min-w-0 flex-1 items-center rounded-r-[5px] border border-white/10 bg-black/40 pr-3 pl-7 backdrop-blur-sm'>
          {error ? (
            <p role='alert' className='text-xs font-normal text-destructive'>
              {error}
            </p>
          ) : (
            <p className='flex items-center gap-1.5 font-bold text-white tabular-nums'>
              {pending && <Spinner className='size-4' />}
              {size !== undefined ? <SizeText bytes={size} tone={tone} /> : pending ? '압축 중…' : '—'}
            </p>
          )}
        </div>
      </div>

      <DropdownMenu>
        <DropdownMenuTrigger aria-label='다운로드' className={downloadClassName}>
          {downloadAllProgress ? (
            <Spinner className='size-6' />
          ) : (
            <IconDownload className='size-6' stroke={2.25} />
          )}
        </DropdownMenuTrigger>
        <DropdownMenuContent side='top' align='end' sideOffset={8} className='w-auto'>
          <DropdownMenuItem
            disabled={!ready}
            onClick={() => result && saveUrl(result.url, `${baseName}.${result.extension}`)}
          >
            <IconPhoto />
            현재 이미지 다운로드
          </DropdownMenuItem>
          <DropdownMenuItem disabled={downloadAllProgress !== null} onClick={onDownloadAll}>
            <IconFileZip />
            {downloadAllProgress ? (
              <span className='tabular-nums'>
                압축 중… {downloadAllProgress.done}/{downloadAllProgress.total}
              </span>
            ) : (
              <>
                모든 이미지 다운로드
                <span className='ml-auto pl-3 font-mono text-xs text-muted-foreground tabular-nums'>
                  ZIP · {imageCount}장
                </span>
              </>
            )}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </section>
  )
}

/** "110 KB"의 숫자는 흰색, 단위는 배지와 같은 색으로 나눠 그린다 */
function SizeText({ bytes, tone }: { bytes: number; tone: Tone }) {
  const [value, unit] = formatBytes(bytes).split(' ')
  return (
    <span>
      {value} <span className={TONE[tone].unit}>{unit}</span>
    </span>
  )
}
