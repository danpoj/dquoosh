'use client'

import type { ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'

export type BlobColor = 'blue' | 'green' | 'orange' | 'purple' | 'red'

export function RoundAction({
  label,
  blob,
  onClick,
  children,
}: {
  label: string
  blob: BlobColor
  onClick: () => void
  children: ReactNode
}) {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            variant='ghost'
            size='icon-lg'
            aria-label={label}
            onClick={onClick}
            style={{ backgroundImage: `url(/blobs/blob-${blob}.svg)` }}
            className='size-12 rounded-full bg-transparent bg-contain bg-center bg-no-repeat text-white drop-shadow-sm transition-transform hover:scale-110 hover:bg-transparent hover:text-white active:scale-95 dark:hover:bg-transparent'
          />
        }
      >
        {children}
      </TooltipTrigger>
      <TooltipContent side='bottom'>{label}</TooltipContent>
    </Tooltip>
  )
}
