export function PatternBackground() {
  return (
    <>
      <div
        aria-hidden='true'
        className='pointer-events-none absolute inset-0 -z-10 bg-[url(/background-tile@2x.webp)] bg-size-[320px_200px] bg-center bg-repeat dark:invert dark:hue-rotate-240'
      />
      <div aria-hidden='true' className='pointer-events-none absolute inset-0 -z-10 bg-background/85' />
    </>
  )
}
