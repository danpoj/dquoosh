import type { Metadata } from 'next'
import { Geist } from 'next/font/google'
import { I18nProvider } from '@/components/i18n-provider'
import { ThemeProvider } from '@/components/theme-provider'
import { TooltipProvider } from '@/components/ui/tooltip'
import { LOCALES } from '@/lib/i18n/config'
import { loadDictionary } from '@/lib/i18n/dictionaries'
import { getDictionary, getLocale } from '@/lib/i18n/server'
import '../globals.css'

const geist = Geist({
  variable: '--font-geist',
  subsets: ['latin', 'latin-ext'],
})

export async function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }))
}

export async function generateMetadata(): Promise<Metadata> {
  const t = await getDictionary()
  return {
    title: 'dquoosh',
    description: t.meta.description,
    alternates: {
      languages: Object.fromEntries(LOCALES.map((locale) => [locale, `/${locale}`])),
    },
  }
}

export default async function RootLayout({ children }: LayoutProps<'/[lang]'>) {
  const locale = await getLocale()
  const dictionary = await loadDictionary(locale)

  return (
    <html lang={locale} className={`${geist.variable} h-full antialiased font-semibold`} suppressHydrationWarning>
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
