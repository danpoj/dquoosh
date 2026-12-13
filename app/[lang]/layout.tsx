import type { Metadata } from 'next'
import { Geist } from 'next/font/google'
import { I18nProvider } from '@/components/i18n-provider'
import { ThemeProvider } from '@/components/theme-provider'
import { TooltipProvider } from '@/components/ui/tooltip'
import { DEFAULT_LOCALE, LOCALES } from '@/lib/i18n/config'
import { loadDictionary } from '@/lib/i18n/dictionaries'
import { getLocale } from '@/lib/i18n/server'
import { SITE_URL } from '@/lib/site'
import '../globals.css'

const geist = Geist({
  variable: '--font-geist',
  subsets: ['latin', 'latin-ext'],
})

export async function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }))
}

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale()
  const t = await loadDictionary(locale)
  const ogImage = { url: '/opengraph.png', width: 1200, height: 630, alt: 'dquoosh — Make images smaller!' }
  return {
    metadataBase: new URL(SITE_URL),
    title: t.meta.title,
    description: t.meta.description,
    alternates: {
      canonical: `/${locale}`,
      languages: {
        ...Object.fromEntries(LOCALES.map((l) => [l, `/${l}`])),
        'x-default': `/${DEFAULT_LOCALE}`,
      },
    },
    openGraph: {
      title: 'dquoosh',
      description: t.meta.description,
      siteName: 'dquoosh',
      type: 'website',
      url: `/${locale}`,
      images: [ogImage],
    },
    twitter: {
      card: 'summary_large_image',
      title: 'dquoosh',
      description: t.meta.description,
      images: [ogImage],
    },
  }
}

export default async function RootLayout({ children }: LayoutProps<'/[lang]'>) {
  const locale = await getLocale()
  const dictionary = await loadDictionary(locale)

  return (
    <html lang={locale} className={`${geist.variable} h-full font-semibold`} suppressHydrationWarning>
      <body className='min-h-full flex flex-col'>
        <ThemeProvider attribute='class' defaultTheme='dark' enableSystem disableTransitionOnChange>
          <I18nProvider locale={locale} dictionary={dictionary}>
            <TooltipProvider>{children}</TooltipProvider>
          </I18nProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
