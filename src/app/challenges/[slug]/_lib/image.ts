'use client'

/**
 * Photos and memes (Shift 01909). The original goes straight to private
 * storage through a signed link (upload.ts sendFile); before that, the
 * browser reads its pixel size and makes the gallery copy, a JPEG up to
 * 1,600 px on the long side, so the server never has to open a 40 MB file.
 */

export const IMAGE_TYPES: Record<string, string> = {
  jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', heic: 'image/heic', heif: 'image/heif',
}
export const IMAGE_ACCEPT = 'image/jpeg,image/png,image/webp,image/heic,image/heif,.jpg,.jpeg,.png,.webp,.heic,.heif'
/** The creative-images bucket's limit; the server says the same. */
export const IMAGE_MAX_MB = 40
const DISPLAY_PX = 1600

export function imageTypeOf(file: File): string | null {
  if (Object.values(IMAGE_TYPES).includes(file.type)) return file.type
  const ext = file.name.split('.').pop()?.toLowerCase() ?? ''
  return IMAGE_TYPES[ext] ?? null
}

export interface ImageRead {
  width: number
  height: number
  /** data:image/jpeg, up to 1,600 px on the long side. */
  display: string
  /** An object URL of the display copy, for the form's preview. */
  preview: string
}

/** Reads a picked image. Throws if this browser can't open it (HEIC outside Safari). */
export async function readImage(file: File): Promise<ImageRead> {
  const url = URL.createObjectURL(file)
  try {
    const img = new Image()
    img.decoding = 'async'
    img.src = url
    await img.decode()
    // naturalWidth/Height already follow the photo's rotation (EXIF).
    const width = img.naturalWidth, height = img.naturalHeight
    if (!width || !height) throw new Error('read')
    const scale = Math.min(1, DISPLAY_PX / Math.max(width, height))
    const c = document.createElement('canvas')
    c.width = Math.round(width * scale)
    c.height = Math.round(height * scale)
    const ctx = c.getContext('2d')!
    // A transparent PNG meme goes on white, not black.
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, c.width, c.height)
    ctx.drawImage(img, 0, 0, c.width, c.height)
    let quality = 0.86
    let display = c.toDataURL('image/jpeg', quality)
    // The server takes up to about 1.5 MB.
    while (display.length > 1_900_000 && quality > 0.5) {
      quality -= 0.1
      display = c.toDataURL('image/jpeg', quality)
    }
    const blob = await (await fetch(display)).blob()
    return { width, height, display, preview: URL.createObjectURL(blob) }
  } finally {
    URL.revokeObjectURL(url)
  }
}
