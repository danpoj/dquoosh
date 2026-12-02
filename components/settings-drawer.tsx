'use client'

import {
  IconCarouselHorizontal,
  IconDeviceDesktop,
  IconLayoutBottombar,
  IconLayoutGrid,
  IconLayoutNavbar,
  IconLayoutSidebar,
  IconLayoutSidebarRight,
  IconMoon,
  IconSettingsFilled,
  IconSquare,
  IconSun,
  IconX,
} from '@tabler/icons-react'
import { useTheme } from 'next-themes'
import { useEffect, type ComponentType, type ReactNode } from 'react'
import { useMediaQuery } from 'usehooks-ts'
import { useSnapshot } from 'valtio'
import { useI18n } from '@/components/i18n-provider'
import { RoundAction } from '@/components/round-action'
import { Button } from '@/components/ui/button'
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from '@/components/ui/drawer'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { LOCALE_NAMES, LOCALES, hasLocale } from '@/lib/i18n/config'
import {
  THUMBNAIL_POSITIONS,
  VIEW_MODES,
  hydrateSettings,
  settingsStore,
  type ThumbnailPosition,
  type ViewMode,
} from '@/lib/settings-store'

const VIEW_ICONS: Record<ViewMode, ComponentType<{ className?: string }>> = {
  carousel: IconCarouselHorizontal,
  list: IconLayoutGrid,
}

const POSITION_ICONS: Record<ThumbnailPosition, ComponentType<{ className?: string }>> = {
  top: IconLayoutNavbar,
  bottom: IconLayoutBottombar,
  left: IconLayoutSidebar,
  right: IconLayoutSidebarRight,
  none: IconSquare,
}

const THEMES = [
  { value: 'light', icon: IconSun },
  { value: 'dark', icon: IconMoon },
  { value: 'system', icon: IconDeviceDesktop },
] as const

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className='flex flex-col gap-2.5'>
      <h3 className='text-xs font-medium text-muted-foreground'>{title}</h3>
      {children}
    </section>
  )
}

export function SettingsDrawer() {
  const { t, locale, setLocale } = useI18n()
  const { theme, setTheme } = useTheme()
  const { viewMode, thumbnailPosition } = useSnapshot(settingsStore)
  const isMobile = useMediaQuery('(max-width: 639px)', { initializeWithValue: false })

  useEffect(() => {
    hydrateSettings()
  }, [])

  return (
    <Drawer showSwipeHandle={isMobile} swipeDirection={isMobile ? 'down' : 'right'}>
      <RoundAction label={t.settings.title} blob='blue' wrap={(button) => <DrawerTrigger render={button} />}>
        <IconSettingsFilled className='size-5' />
      </RoundAction>
      <DrawerContent>
        <div className='flex min-h-0 flex-1 flex-col'>
          <DrawerHeader className='flex-row items-start justify-between gap-4 p-5 pb-0 text-left group-data-[swipe-axis=y]/drawer-popup:text-left'>
            <div className='flex flex-col gap-1'>
              <DrawerTitle className='text-lg font-semibold'>{t.settings.title}</DrawerTitle>
              <DrawerDescription>{t.settings.description}</DrawerDescription>
            </div>
            <DrawerClose
              render={
                <Button variant='ghost' size='icon-sm' aria-label={t.settings.close}>
                  <IconX />
                </Button>
              }
            />
          </DrawerHeader>

          <div className='flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto p-5'>
            <Section title={t.settings.view}>
              <ToggleGroup
                variant='outline'
                value={[viewMode]}
                onValueChange={(value: string[]) => {
                  const next = VIEW_MODES.find((mode) => mode === value[0])
                  if (next) settingsStore.viewMode = next
                }}
                aria-label={t.settings.view}
                className='grid w-full grid-cols-2'
              >
                {VIEW_MODES.map((mode) => {
                  const Icon = VIEW_ICONS[mode]
                  return (
                    <ToggleGroupItem key={mode} value={mode} className='rounded-2xl'>
                      <Icon />
                      {t.settings.views[mode]}
                    </ToggleGroupItem>
                  )
                })}
              </ToggleGroup>
            </Section>

            {viewMode === 'carousel' && (
              <Section title={t.settings.thumbnails}>
                <ToggleGroup
                  variant='outline'
                  value={[thumbnailPosition]}
                  onValueChange={(value: string[]) => {
                    const next = THUMBNAIL_POSITIONS.find((position) => position === value[0])
                    if (next) settingsStore.thumbnailPosition = next
                  }}
                  aria-label={t.settings.thumbnails}
                  className='grid w-full grid-cols-5'
                >
                  {THUMBNAIL_POSITIONS.map((position) => {
                    const Icon = POSITION_ICONS[position]
                    return (
                      <ToggleGroupItem
                        key={position}
                        value={position}
                        aria-label={t.settings.positions[position]}
                        className='h-auto flex-col gap-1.5 rounded-2xl py-2.5 text-xs'
                      >
                        <Icon className='size-5' />
                        {t.settings.positions[position]}
                      </ToggleGroupItem>
                    )
                  })}
                </ToggleGroup>
              </Section>
            )}

            <Section title={t.settings.theme}>
              <ToggleGroup
                variant='outline'
                value={theme ? [theme] : []}
                onValueChange={(value: string[]) => {
                  if (value[0]) setTheme(value[0])
                }}
                aria-label={t.settings.theme}
                className='grid w-full grid-cols-3'
              >
                {THEMES.map(({ value, icon: Icon }) => (
                  <ToggleGroupItem key={value} value={value} className='rounded-2xl'>
                    <Icon />
                    {t.settings.themes[value]}
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
            </Section>

            <Section title={t.common.language}>
              <ToggleGroup
                variant='outline'
                value={[locale]}
                onValueChange={(value: string[]) => {
                  if (value[0] && hasLocale(value[0])) setLocale(value[0])
                }}
                aria-label={t.common.language}
                className='grid w-full grid-cols-2'
              >
                {LOCALES.map((code) => (
                  <ToggleGroupItem key={code} value={code} lang={code} className='rounded-2xl'>
                    {LOCALE_NAMES[code]}
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
            </Section>
          </div>
        </div>
      </DrawerContent>
    </Drawer>
  )
}
