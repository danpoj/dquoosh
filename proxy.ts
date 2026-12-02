import { match } from '@formatjs/intl-localematcher'
import Negotiator from 'negotiator'
import { NextResponse, type NextRequest } from 'next/server'
import { DEFAULT_LOCALE, LOCALE_COOKIE, LOCALES, hasLocale, localeForCountry, type Locale } from '@/lib/i18n/config'

const SUPPORTED_LANGUAGES = new Set(LOCALES.map((locale) => locale.split('-')[0]))

function getLocale(request: NextRequest): Locale {
  const saved = request.cookies.get(LOCALE_COOKIE)?.value
  if (saved && hasLocale(saved)) return saved

  const headers = { 'accept-language': request.headers.get('accept-language') ?? '' }
  const languages = new Negotiator({ headers }).languages().filter((language) => language !== '*')
  if (languages.some((language) => SUPPORTED_LANGUAGES.has(language.split('-')[0].toLowerCase()))) {
    try {
      return match(languages, LOCALES, DEFAULT_LOCALE) as Locale
    } catch {}
  }

  const country = request.headers.get('x-vercel-ip-country') ?? request.headers.get('cf-ipcountry')
  return localeForCountry(country) ?? DEFAULT_LOCALE
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl
  const pathnameHasLocale = LOCALES.some((locale) => pathname === `/${locale}` || pathname.startsWith(`/${locale}/`))
  if (pathnameHasLocale) return

  request.nextUrl.pathname = `/${getLocale(request)}${pathname === '/' ? '' : pathname}`
  return NextResponse.redirect(request.nextUrl)
}

export const config = {
  matcher: ['/((?!_next|.*\\..*).*)'],
}
