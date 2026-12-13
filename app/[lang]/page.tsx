import { ImageUploader } from '@/components/upload/image-uploader'
import { loadDictionary } from '@/lib/i18n/dictionaries'
import { getLocale } from '@/lib/i18n/server'
import { SITE_URL } from '@/lib/site'

export default async function Page() {
  const locale = await getLocale()
  const t = await loadDictionary(locale)
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'dquoosh',
    url: `${SITE_URL}/${locale}`,
    description: t.meta.description,
    inLanguage: locale,
    applicationCategory: 'MultimediaApplication',
    operatingSystem: 'Any',
    browserRequirements: 'Requires JavaScript and WebAssembly',
    isAccessibleForFree: true,
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    featureList: ['JPEG', 'PNG', 'WebP', 'AVIF', 'JPEG XL', 'QOI'].map((format) => `${format} compression and conversion`),
    image: `${SITE_URL}/opengraph.png`,
  }

  return (
    <>
      <script
        type='application/ld+json'
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />
      <ImageUploader />
    </>
  )
}
