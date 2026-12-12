'use client'

import { useRef } from 'react'
import { X } from '@phosphor-icons/react'
import { useDialog } from '@/components/walk-audit/useDialog'

interface Props {
  src: string
  alt?: string
  onClose: () => void
}

export default function PhotoLightbox({ src, alt, onClose }: Props) {
  const ref = useRef<HTMLDivElement>(null)
  useDialog(ref, onClose)

  return (
    <div
      ref={ref}
      role="dialog"
      aria-modal="true"
      aria-label="Photo"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85"
      onClick={onClose}
    >
      <button
        onClick={onClose}
        aria-label="Close"
        className="absolute right-4 top-4 z-10 flex h-12 w-12 items-center justify-center rounded-full bg-black/60 text-white transition hover:bg-black/80"
      >
        <X size={20} weight="bold" />
      </button>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={alt ?? ''}
        onClick={(e) => e.stopPropagation()}
        className="max-h-[90vh] max-w-[95vw] rounded-lg object-contain"
      />
    </div>
  )
}
