import { proxy, ref } from 'valtio'
import { LOCALE_COOKIE, type Locale } from './config'
import { loadDictionary, type Dictionary } from './dictionaries'

type I18nState = {
  locale: Locale
  t: Dictionary
}

export type I18nStore = {
  state: I18nState
  setLocale: (locale: Locale) => Promise<void>
}

const ONE_YEAR = 60 * 60 * 24 * 365

export function createI18nStore(locale: Locale, dictionary: Dictionary): I18nStore {
  const state = proxy<I18nState>({ locale, t: ref(dictionary) })
  let latestRequest = locale

  const setLocale = async (next: Locale) => {
    latestRequest = next
    document.cookie = `${LOCALE_COOKIE}=${next}; path=/; max-age=${ONE_YEAR}; samesite=lax`
    const t = await loadDictionary(next)
    if (latestRequest !== next) return

    state.locale = next
    state.t = ref(t)
    document.documentElement.lang = next
    const { pathname, search, hash } = window.location
    const rest = pathname.replace(/^\/[^/]+/, '')
    window.history.replaceState(null, '', `/${next}${rest}${search}${hash}`)
  }

  return { state, setLocale }
}
