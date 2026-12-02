import { cn } from '@/lib/utils'

/**
 * 다크 모드용 로고는 흰 테두리라 밝은 배경에서 보이지 않으므로, 라이트 모드에선 진한 테두리 버전을 쓴다.
 * 서버 렌더링 시점엔 테마를 알 수 없어서 두 이미지를 모두 그리고 CSS로 하나만 보여준다.
 */
export function BrandLogo({ className, priority }: { className?: string; priority?: boolean }) {
  const fetchPriority = priority ? 'high' : undefined
  return (
    <>
      <img src='/brand-light.svg' alt='' fetchPriority={fetchPriority} className={cn('dark:hidden', className)} />
      <img src='/brand.svg' alt='' fetchPriority={fetchPriority} className={cn('hidden dark:block', className)} />
    </>
  )
}
