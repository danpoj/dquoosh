import { notFound } from 'next/navigation'
import { lang } from 'next/root-params'
import { hasLocale, type Locale } from './config'
import { loadDictionary } from './dictionaries'

/** 루트 파라미터 `[lang]`에서 현재 언어를 읽는다. 지원하지 않는 값이면 404. */
export async function getLocale(): Promise<Locale> {
  const locale = await lang()
  if (!hasLocale(locale)) notFound()
  return locale
}

export async function getDictionary() {
  return loadDictionary(await getLocale())
}
