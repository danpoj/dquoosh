import type { Metadata } from 'next'
import localFont from 'next/font/local'
import { ThemeProvider } from '@/components/theme-provider'
import { TooltipProvider } from '@/components/ui/tooltip'
import './globals.css'

const nexonGothic = localFont({
  variable: '--font-nexon-gothic',
  src: [
    { path: './fonts/NEXONLv2Gothic-Light.woff2', weight: '300', style: 'normal' },
    { path: './fonts/NEXONLv2Gothic-Regular.woff2', weight: '400', style: 'normal' },
    { path: './fonts/NEXONLv2Gothic-Medium.woff2', weight: '500', style: 'normal' },
    { path: './fonts/NEXONLv2Gothic-Bold.woff2', weight: '700', style: 'normal' },
  ],
})

export const metadata: Metadata = {
  title: 'dquoosh',
  description: 'image compression web app',
}

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang='ko' className={`${nexonGothic.variable} h-full antialiased font-semibold`} suppressHydrationWarning>
      <body className='min-h-full flex flex-col'>
        <ThemeProvider attribute='class' defaultTheme='dark' enableSystem disableTransitionOnChange>
          <TooltipProvider>{children}</TooltipProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
