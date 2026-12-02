import type { Locale } from './config'
import type en from './dictionaries/en.json'

export type Dictionary = typeof en

export type PluralMessage = { one: string; other: string }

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

export function interpolate(template: string, values: Record<string, string | number>) {
  return template.replace(/\{(\w+)\}/g, (match, key: string) => (key in values ? String(values[key]) : match))
}

export function pluralize(locale: Locale, message: PluralMessage, count: number) {
  const form = new Intl.PluralRules(locale).select(count) === 'one' ? message.one : message.other
  return interpolate(form, { count })
}
