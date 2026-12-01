import Link from 'next/link'

export function SiteHeader() {
  return (
    <header className='sticky top-0 z-40 border-b bg-background/80 backdrop-blur-md'>
      <a
        href='#main'
        className='sr-only bg-foreground px-3 py-2 text-sm text-background focus-visible:not-sr-only focus-visible:absolute focus-visible:top-2 focus-visible:left-2'
      >
        본문으로 건너뛰기
      </a>
      <div className='mx-auto flex h-14 w-full max-w-6xl items-center justify-between px-4 sm:px-6'>
        <Link
          href='/'
          translate='no'
          className='flex items-center gap-2.5 text-[15px] font-semibold tracking-tight outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50'
        >
          <span aria-hidden='true' className='size-3.5 bg-foreground' />
          dquoosh
        </Link>
        <p className='flex items-center gap-2 font-mono text-[11px] font-normal tracking-wider text-muted-foreground uppercase'>
          <span aria-hidden='true' className='size-1.5 bg-emerald-500' />
          Runs Locally
        </p>
      </div>
    </header>
  )
}
