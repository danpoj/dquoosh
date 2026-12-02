export const LOCALES = ['en', 'ko', 'ja', 'zh-CN', 'zh-TW', 'es', 'fr', 'de'] as const

export type Locale = (typeof LOCALES)[number]

export const DEFAULT_LOCALE: Locale = 'en'

/** 사용자가 언어 토글로 직접 고른 언어. 다음 방문 시 자동 감지보다 우선한다. */
export const LOCALE_COOKIE = 'NEXT_LOCALE'

/** 언어 선택 메뉴에 보여줄 각 언어의 자국어 이름 */
export const LOCALE_NAMES: Record<Locale, string> = {
  en: 'English',
  ko: '한국어',
  ja: '日本語',
  'zh-CN': '简体中文',
  'zh-TW': '繁體中文',
  es: 'Español',
  fr: 'Français',
  de: 'Deutsch',
}

export const hasLocale = (value: string): value is Locale => (LOCALES as readonly string[]).includes(value)

/** 브라우저 언어 설정으로 판단할 수 없을 때 IP 국가 코드(ISO 3166-1 alpha-2)로 언어를 고른다. */
const COUNTRY_LOCALES: Record<string, Locale> = {
  KR: 'ko',
  JP: 'ja',
  CN: 'zh-CN',
  SG: 'zh-CN',
  TW: 'zh-TW',
  HK: 'zh-TW',
  MO: 'zh-TW',
  ES: 'es',
  MX: 'es',
  AR: 'es',
  CO: 'es',
  CL: 'es',
  PE: 'es',
  VE: 'es',
  EC: 'es',
  GT: 'es',
  CU: 'es',
  BO: 'es',
  DO: 'es',
  HN: 'es',
  PY: 'es',
  SV: 'es',
  NI: 'es',
  CR: 'es',
  PA: 'es',
  UY: 'es',
  FR: 'fr',
  BE: 'fr',
  MC: 'fr',
  LU: 'fr',
  SN: 'fr',
  CI: 'fr',
  DE: 'de',
  AT: 'de',
  CH: 'de',
  LI: 'de',
}

export const localeForCountry = (country: string | null | undefined): Locale | undefined =>
  country ? COUNTRY_LOCALES[country.toUpperCase()] : undefined
