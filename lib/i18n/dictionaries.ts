import type { Locale } from './config'
import type en from './dictionaries/en.json'

export type Dictionary = typeof en

export type PluralMessage = { one: string; other: string }

// 서버에서는 현재 언어 하나만 읽고, 클라이언트에서는 언어를 바꿀 때 해당 사전만 지연 로드한다.
// `satisfies`로 모든 언어 사전이 영어 사전과 같은 키를 갖는지 타입 검사한다.
const dictionaries = {
  en: () => import('./dictionaries/en.json').then((module) => module.default),
  ko: () => import('./dictionaries/ko.json').then((module) => module.default),
  ja: () => import('./dictionaries/ja.json').then((module) => module.default),
  'zh-CN': () => import('./dictionaries/zh-CN.json').then((module) => module.default),
  'zh-TW': () => import('./dictionaries/zh-TW.json').then((module) => module.default),
  es: () => import('./dictionaries/es.json').then((module) => module.default),
  fr: () => import('./dictionaries/fr.json').then((module) => module.default),
  de: () => import('./dictionaries/de.json').then((module) => module.default),
} satisfies Record<Locale, () => Promise<Dictionary>>

export const loadDictionary = (locale: Locale): Promise<Dictionary> => dictionaries[locale]()

/** `{name}` 자리표시자를 값으로 바꾼다. */
export function interpolate(template: string, values: Record<string, string | number>) {
  return template.replace(/\{(\w+)\}/g, (match, key: string) => (key in values ? String(values[key]) : match))
}

/** 언어별 복수형 규칙(Intl.PluralRules)에 맞는 문구를 골라 `{count}`를 채운다. */
export function pluralize(locale: Locale, message: PluralMessage, count: number) {
  const form = new Intl.PluralRules(locale).select(count) === 'one' ? message.one : message.other
  return interpolate(form, { count })
}
