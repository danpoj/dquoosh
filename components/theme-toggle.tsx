'use client'

import { IconMoonFilled, IconSunFilled } from '@tabler/icons-react'
import { useTheme } from 'next-themes'
import { useI18n } from '@/components/i18n-provider'
import { RoundAction } from '@/components/round-action'

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme()
  const { t } = useI18n()

  return (
    <RoundAction label={t.common.theme} blob='orange' onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}>
      {/* 서버 렌더링 시 테마를 알 수 없으므로 CSS로 아이콘을 전환해 hydration 불일치를 피한다. */}
      <IconSunFilled className='size-5 dark:hidden' />
      <IconMoonFilled className='hidden size-5 dark:block' />
    </RoundAction>
  )
}
