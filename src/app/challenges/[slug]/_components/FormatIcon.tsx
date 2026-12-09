import { Image as ImageIcon, VideoCamera } from '@phosphor-icons/react'

/** Video or still, as a picture: people read the icon before the word "still" (Keith 2026-12-09).
 *  Phosphor weights per the design system: regular at 15px and up, bold below. */
export function FormatIcon({ kind, size = 20, className = '' }: { kind: 'video' | 'still'; size?: number; className?: string }) {
  const Icon = kind === 'still' ? ImageIcon : VideoCamera
  return <Icon aria-hidden size={size} weight={size < 15 ? 'bold' : 'regular'} className={`shrink-0 text-forest ${className}`} />
}
