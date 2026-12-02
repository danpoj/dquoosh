import { cn } from '@/lib/utils'

const CORNERS = [
  '-top-px -left-px border-t border-l',
  '-top-px -right-px border-t border-r',
  '-bottom-px -left-px border-b border-l',
  '-bottom-px -right-px border-b border-r',
]

export function CornerMarks({ className }: { className?: string }) {
  return CORNERS.map((corner) => (
    <span
      key={corner}
      aria-hidden='true'
      className={cn('pointer-events-none absolute size-3 border-foreground', corner, className)}
    />
  ))
}
