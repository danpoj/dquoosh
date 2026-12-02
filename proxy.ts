import { match } from '@formatjs/intl-localematcher'
import Negotiator from 'negotiator'
import { NextResponse, type NextRequest } from 'next/server'
import { DEFAULT_LOCALE, LOCALE_COOKIE, LOCALES, hasLocale, localeForCountry, type Locale } from '@/lib/i18n/config'

const SUPPORTED_LANGUAGES = new Set(LOCALES.map((locale) => locale.split('-')[0]))

function getLocale(request: NextRequest): Locale {
  // 1. 언어 토글로 직접 고른 언어
  const saved = request.cookies.get(LOCALE_COOKIE)?.value
  if (saved && hasLocale(saved)) return saved

  // 2. 브라우저 언어 설정 (Accept-Language)
  const headers = { 'accept-language': request.headers.get('accept-language') ?? '' }
  const languages = new Negotiator({ headers }).languages().filter((language) => language !== '*')
  if (languages.some((language) => SUPPORTED_LANGUAGES.has(language.split('-')[0].toLowerCase()))) {
    try {
      return match(languages, LOCALES, DEFAULT_LOCALE) as Locale
    } catch {
      // 잘못된 언어 태그가 섞여 있으면 다음 단계로 넘어간다.
    }
  }

  // 3. 접속 위치 (Vercel / Cloudflare가 붙여 주는 국가 헤더)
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
  // _next 내부 경로와 public 폴더의 정적 파일(확장자가 있는 경로)은 건너뛴다.
  matcher: ['/((?!_next|.*\\..*).*)'],
}
