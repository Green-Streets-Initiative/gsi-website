import { Image as ImageIcon, VideoCamera } from '@phosphor-icons/react'

/** Video or still, as a picture: people read the icon before the word "still" (Keith 2026-12-09).
 *  Phosphor weights per the design system: regular at 15px and up, bold below. */
export function FormatIcon({ kind, size = 20, className = '' }: { kind: 'video' | 'still'; size?: number; className?: string }) {
  const Icon = kind === 'still' ? ImageIcon : VideoCamera
  return <Icon aria-hidden size={size} weight={size < 15 ? 'bold' : 'regular'} className={`shrink-0 text-forest ${className}`} />
}

/** The hero's two formats, drawn as small phone screens like the one held up in the photo
 *  (gate review 13: pale rounded squares read as stock icons). The camera and the picture tell the two apart (the red dot read as a notification badge: gate review 14). */
export function FormatScreen({ kind }: { kind: 'video' | 'still' }) {
  const Icon = kind === 'still' ? ImageIcon : VideoCamera
  return (
    <span aria-hidden className="grid h-12 w-9 shrink-0 place-items-center rounded-[8px] border-2 border-navy bg-navy shadow-[0_2px_0_rgba(25,26,46,0.15)]">
      <Icon size={20} weight="regular" className="text-white" />
    </span>
  )
}
