'use client'

import { createContext, use, useRef, useState, type ReactNode } from 'react'
import { LOCALE_COOKIE, type Locale } from '@/lib/i18n/config'
import {
  interpolate,
  loadDictionary,
  pluralize,
  type Dictionary,
  type PluralMessage,
} from '@/lib/i18n/dictionaries'

type I18n = {
  locale: Locale
  t: Dictionary
  setLocale: (locale: Locale) => Promise<void>
  format: (template: string, values: Record<string, string | number>) => string
  plural: (message: PluralMessage, count: number) => string
}

const I18nContext = createContext<I18n | null>(null)

const ONE_YEAR = 60 * 60 * 24 * 365

export function I18nProvider({
  locale: initialLocale,
  dictionary,
  children,
}: {
  locale: Locale
  dictionary: Dictionary
  children: ReactNode
}) {
  const [state, setState] = useState({ locale: initialLocale, t: dictionary })
  const latestRequest = useRef<Locale>(initialLocale)

  // 언어를 바꿔도 업로드한 이미지와 편집 상태가 사라지지 않도록, 페이지를 다시 그리지 않고
  // 사전만 클라이언트에서 불러와 교체한다. URL과 쿠키도 맞춰 두어 새로고침·재방문 시 같은 언어가 유지된다.
  const setLocale = async (next: Locale) => {
    latestRequest.current = next
    document.cookie = `${LOCALE_COOKIE}=${next}; path=/; max-age=${ONE_YEAR}; samesite=lax`
    const t = await loadDictionary(next)
    // 빠르게 여러 번 바꿨다면 마지막 선택만 반영한다.
    if (latestRequest.current !== next) return

    setState({ locale: next, t })
    document.documentElement.lang = next
    const { pathname, search, hash } = window.location
    const rest = pathname.replace(/^\/[^/]+/, '')
    window.history.replaceState(null, '', `/${next}${rest}${search}${hash}`)
  }

  const value: I18n = {
    locale: state.locale,
    t: state.t,
    setLocale,
    format: interpolate,
    plural: (message, count) => pluralize(state.locale, message, count),
  }

  return <I18nContext value={value}>{children}</I18nContext>
}

export function useI18n() {
  const context = use(I18nContext)
  if (!context) throw new Error('useI18n must be used within I18nProvider')
  return context
}
