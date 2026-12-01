export function UploadZone({ onFiles }: { onFiles: (files: File[]) => void }) {
  return (
    <main id='main' className='h-dvh w-full overflow-hidden bg-neutral-950 text-white'>
      <label className='group relative isolate flex size-full cursor-pointer items-center justify-center has-[input:focus-visible]:ring-[3px] has-[input:focus-visible]:ring-ring/50 has-[input:focus-visible]:ring-inset'>
        <input
          type='file'
          name='images'
          accept='image/*'
          multiple
          className='sr-only'
          onChange={(e) => {
            onFiles(Array.from(e.currentTarget.files ?? []))
            e.currentTarget.value = ''
          }}
        />

        {/* 원본 무늬의 실제 주기(546.9×340px)를 640×400에 맞춰 잘라낸 이음새 없는 타일. 320×200으로 표시해 레티나에서 2배 해상도 */}
        <div
          aria-hidden='true'
          className='pointer-events-none absolute inset-0 -z-10 bg-[url(/background-tile@2x.webp)] bg-size-[320px_200px] bg-center bg-repeat invert hue-rotate-180'
        />
        {/* 반전(검은 바탕 + 흰 선)한 무늬를 한 번 더 눌러 차분하게 하고, 가운데는 더 어둡게 해 문구에 시선을 모은다 */}
        <div aria-hidden='true' className='pointer-events-none absolute inset-0 -z-10 bg-neutral-950/60' />

        <div className='flex flex-col items-center gap-2'>
          <div className='flex items-center gap-2'>
            <img src='/brand.svg' alt='' fetchPriority='high' className='size-16' />
            <p translate='no' className='mt-3 text-3xl font-semibold tracking-tight text-white'>
              dquoosh
            </p>
          </div>
          <span className='border border-white/15 bg-white/5 px-7 py-3.5 font-mono text-xs font-normal tracking-[0.35em] text-white/80 uppercase transition-colors group-hover:border-white/40 group-hover:bg-white/10 group-hover:text-white'>
            click or drag images
          </span>
        </div>
      </label>
    </main>
  )
}
