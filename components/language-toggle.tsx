'use client'

import { IconLanguage } from '@tabler/icons-react'
import { useI18n } from '@/components/i18n-provider'
import { RoundAction } from '@/components/round-action'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { LOCALE_NAMES, LOCALES, hasLocale } from '@/lib/i18n/config'

export function LanguageToggle() {
  const { locale, setLocale, t } = useI18n()

  return (
    <DropdownMenu>
      <RoundAction
        label={t.common.language}
        blob='green'
        wrap={(button) => <DropdownMenuTrigger render={button} />}
      >
        <IconLanguage className='size-5' stroke={2.25} />
      </RoundAction>
      <DropdownMenuContent side='bottom' align='end' sideOffset={8} className='w-auto'>
        <DropdownMenuGroup>
          <DropdownMenuLabel>{t.common.language}</DropdownMenuLabel>
          <DropdownMenuRadioGroup
            value={locale}
            onValueChange={(value: string) => {
              if (hasLocale(value)) setLocale(value)
            }}
          >
            {LOCALES.map((code) => (
              <DropdownMenuRadioItem key={code} value={code} lang={code} closeOnClick>
                {LOCALE_NAMES[code]}
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
