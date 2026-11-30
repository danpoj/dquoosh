'use client'

import { useState } from 'react'

export default function Home() {
  const [image, setImage] = useState<HTMLImageElement | null>(null)
  const [width, setWidth] = useState(0)
  const [height, setHeight] = useState(0)
  const [resultUrl, setResultUrl] = useState('')

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return

    const image = new Image()
    image.src = URL.createObjectURL(file)
    await image.decode()
    setImage(image)
    setWidth(image.naturalWidth)
    setHeight(image.naturalHeight)
    setResultUrl('')
  }

  // 2. 원하는 크기의 canvas에 이미지를 그리고, 그 canvas를 PNG 파일로 만든다
  async function handleResize() {
    if (!image) return

    const canvas = new OffscreenCanvas(width, height)
    canvas.getContext('2d')!.drawImage(image, 0, 0, width, height)
    const blob = await canvas.convertToBlob({ type: 'image/jpeg' })
    setResultUrl(URL.createObjectURL(blob))
  }

  return (
    <div className='flex flex-col items-center gap-2 p-4'>
      <input type='file' accept='image/*' onChange={handleFile} />

      {image && (
        <>
          <div>
            <input
              type='number'
              value={width}
              onChange={(e) => setWidth(Number(e.target.value))}
            />
            {' × '}
            <input
              type='number'
              value={height}
              onChange={(e) => setHeight(Number(e.target.value))}
            />
            <button onClick={handleResize}>resize</button>
          </div>

          {/* 3. 결과가 있으면 결과를, 없으면 원본을 보여준다 */}
          <img src={resultUrl || image.src} alt='' />

          {resultUrl && (
            <a href={resultUrl} download='hello-world'>
              download
            </a>
          )}
        </>
      )}
    </div>
  )
}
