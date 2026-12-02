'use client'

import { IconX } from '@tabler/icons-react'
import { useMediaQuery } from 'usehooks-ts'
import { useI18n } from '@/components/i18n-provider'
import { RoundAction } from '@/components/round-action'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from '@/components/ui/drawer'

type Props = {
  imageCount: number
  onConfirm: () => void
}

export function ClearAllButton({ imageCount, onConfirm }: Props) {
  const { t, plural } = useI18n()
  const isMobile = useMediaQuery('(max-width: 639px)', { initializeWithValue: false })
  const copy = t.gallery.clearConfirm
  const description = plural(copy.description, imageCount)

  const icon = <IconX className='size-5 stroke-3' />

  if (isMobile) {
    return (
      <Drawer showSwipeHandle swipeDirection='down'>
        <RoundAction label={t.gallery.clear} blob='red' wrap={(button) => <DrawerTrigger render={button} />}>
          {icon}
        </RoundAction>
        <DrawerContent>
          <DrawerHeader className='p-5 pb-0'>
            <DrawerTitle className='text-lg font-semibold'>{copy.title}</DrawerTitle>
            <DrawerDescription>{description}</DrawerDescription>
          </DrawerHeader>
          <DrawerFooter className='mt-0 p-5'>
            <DrawerClose render={<Button variant='destructive' size='lg' onClick={onConfirm} />}>
              {copy.confirm}
            </DrawerClose>
            <DrawerClose render={<Button variant='outline' size='lg' />}>{copy.cancel}</DrawerClose>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    )
  }

  return (
    <Dialog>
      <RoundAction label={t.gallery.clear} blob='red' wrap={(button) => <DialogTrigger render={button} />}>
        {icon}
      </RoundAction>
      <DialogContent showCloseButton={false}>
        <DialogHeader>
          <DialogTitle>{copy.title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose render={<Button variant='outline' />}>{copy.cancel}</DialogClose>
          <DialogClose render={<Button variant='destructive' onClick={onConfirm} />}>{copy.confirm}</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
