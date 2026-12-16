import OGImage from './opengraph-image'

/** Twitter/X card: the same image as og:image. Next reads these route
 *  settings from this file itself, so they are written out, not re-exported. */
export const runtime = 'nodejs'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'
export const revalidate = 86400
export const alt = 'The bike route between two towns, with the minutes by T and by bike'

export default OGImage
