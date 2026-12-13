import type { MetadataRoute } from 'next'
import { DEFAULT_LOCALE, LOCALES } from '@/lib/i18n/config'
import { SITE_URL } from '@/lib/site'

export default function sitemap(): MetadataRoute.Sitemap {
  const languages = {
    ...Object.fromEntries(LOCALES.map((locale) => [locale, `${SITE_URL}/${locale}`])),
    'x-default': `${SITE_URL}/${DEFAULT_LOCALE}`,
  }

  return LOCALES.map((locale) => ({
    url: `${SITE_URL}/${locale}`,
    changeFrequency: 'monthly',
    priority: 1,
    alternates: { languages },
  }))
}
