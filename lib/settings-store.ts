import { proxy, subscribe } from 'valtio'
import type { Position } from '@/components/carousel'

export const VIEW_MODES = ['list', 'carousel'] as const

export type ViewMode = (typeof VIEW_MODES)[number]

export const THUMBNAIL_POSITIONS = ['top', 'bottom', 'left', 'right', 'none'] as const

export type ThumbnailPosition = (typeof THUMBNAIL_POSITIONS)[number]

type Settings = {
  viewMode: ViewMode
  thumbnailPosition: ThumbnailPosition
}

const STORAGE_KEY = 'dquoosh:settings:v1'

export const settingsStore = proxy<Settings>({
  viewMode: 'list',
  thumbnailPosition: 'top',
})

export const toCarouselPosition = (position: ThumbnailPosition): Position | null =>
  position === 'none' ? null : position

const isViewMode = (value: unknown): value is ViewMode => (VIEW_MODES as readonly unknown[]).includes(value)

const isThumbnailPosition = (value: unknown): value is ThumbnailPosition =>
  (THUMBNAIL_POSITIONS as readonly unknown[]).includes(value)

let hydrated = false

export function hydrateSettings() {
  if (hydrated) return
  hydrated = true

  try {
    const saved: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null')
    if (saved && typeof saved === 'object') {
      if ('viewMode' in saved && isViewMode(saved.viewMode)) settingsStore.viewMode = saved.viewMode
      if ('thumbnailPosition' in saved && isThumbnailPosition(saved.thumbnailPosition))
        settingsStore.thumbnailPosition = saved.thumbnailPosition
    }
  } catch {}

  subscribe(settingsStore, () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settingsStore))
    } catch {}
  })
}
