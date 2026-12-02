'use client'

import { createContext, use, useState, type ReactNode } from 'react'
import { useSnapshot } from 'valtio'
import type { Locale } from '@/lib/i18n/config'
import { interpolate, pluralize, type Dictionary, type PluralMessage } from '@/lib/i18n/dictionaries'
import { createI18nStore, type I18nStore } from '@/lib/i18n/store'

const I18nStoreContext = createContext<I18nStore | null>(null)

export function I18nProvider({
  locale,
  dictionary,
  children,
}: {
  locale: Locale
  dictionary: Dictionary
  children: ReactNode
}) {
  const [store] = useState(() => createI18nStore(locale, dictionary))

  return <I18nStoreContext value={store}>{children}</I18nStoreContext>
}

export function useI18n() {
  const store = use(I18nStoreContext)
  if (!store) throw new Error('useI18n must be used within I18nProvider')

  const { locale, t } = useSnapshot(store.state)

  return {
    locale,
    t,
    setLocale: store.setLocale,
    format: interpolate,
    plural: (message: PluralMessage, count: number) => pluralize(locale, message, count),
  }
}
