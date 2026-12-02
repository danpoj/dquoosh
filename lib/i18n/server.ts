import { notFound } from 'next/navigation'
import { lang } from 'next/root-params'
import { hasLocale, type Locale } from './config'
import { loadDictionary } from './dictionaries'

export async function getLocale(): Promise<Locale> {
  const locale = await lang()
  if (!hasLocale(locale)) notFound()
  return locale
}

export async function getDictionary() {
  return loadDictionary(await getLocale())
}
