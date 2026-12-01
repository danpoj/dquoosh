export function DragOverlay({ visible }: { visible: boolean }) {
  if (!visible) return null

  return (
    <div className='pointer-events-none fixed inset-0 z-50 flex items-center justify-center bg-background/90'>
      <p>여기에 놓기</p>
    </div>
  )
}
