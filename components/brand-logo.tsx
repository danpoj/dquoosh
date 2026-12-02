import { cn } from '@/lib/utils'

export function BrandLogo({ className, priority }: { className?: string; priority?: boolean }) {
  const fetchPriority = priority ? 'high' : undefined
  return (
    <>
      <img src='/brand-light.svg' alt='' fetchPriority={fetchPriority} className={cn('dark:hidden', className)} />
      <img src='/brand.svg' alt='' fetchPriority={fetchPriority} className={cn('hidden dark:block', className)} />
    </>
  )
}
