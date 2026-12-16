import { homeShareCard } from '@/lib/home/share-card'
import { resolveSiteLocale } from '@/lib/site-i18n'

/** The home page's share card in the language asked for (?lang=es, pt-BR, zh-Hans). */
export const runtime = 'nodejs'

export async function GET(req: Request) {
  const lang = new URL(req.url).searchParams.get('lang')
  const res = await homeShareCard(resolveSiteLocale(lang, null))
  res.headers.set('Cache-Control', 'public, max-age=86400, s-maxage=604800')
  return res
}
