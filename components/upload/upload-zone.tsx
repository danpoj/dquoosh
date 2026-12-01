export function UploadZone({ onFiles }: { onFiles: (files: File[]) => void }) {
  return (
    <label className='flex min-h-dvh cursor-pointer flex-col items-center justify-center'>
      <input
        type='file'
        accept='image/*'
        multiple
        className='sr-only'
        onChange={(e) => {
          onFiles(Array.from(e.currentTarget.files ?? []))
          e.currentTarget.value = ''
        }}
      />
      <p>클릭해서 이미지를 선택하거나 끌어다 놓으세요</p>
    </label>
  )
}
