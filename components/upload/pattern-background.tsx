/** 업로드 화면과 갤러리 화면이 공유하는 어두운 무늬 배경. 부모에 `relative isolate` 가 있어야 한다. */
export function PatternBackground() {
  return (
    <>
      {/* 원본 무늬의 실제 주기(546.9×340px)를 640×400에 맞춰 잘라낸 이음새 없는 타일. 320×200으로 표시해 레티나에서 2배 해상도 */}
      <div
        aria-hidden='true'
        className='pointer-events-none absolute inset-0 -z-10 bg-[url(/background-tile@2x.webp)] bg-size-[320px_200px] bg-center bg-repeat invert hue-rotate-180'
      />
      {/* 반전(검은 바탕 + 흰 선)한 무늬를 한 번 더 눌러 차분하게 하고, 가운데는 더 어둡게 해 문구에 시선을 모은다 */}
      <div aria-hidden='true' className='pointer-events-none absolute inset-0 -z-10 bg-neutral-950/60' />
    </>
  )
}
