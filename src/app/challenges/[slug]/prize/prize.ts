/**
 * The prize pick page's side of creative-challenges (Shift 01952): a
 * Commercial Break winner, or a 13-to-17 winner's parent, chooses their gift
 * card from the rewards catalog Walk/Ride Day winners pick from. The link in
 * their email carries #r=<reward>&k=<key>; it is read in the browser only.
 */
import { post } from '../_lib/api'

export type PrizeState = 'pick' | 'buying' | 'sending' | 'ready'

export interface PrizeShop {
  id: string
  name: string
  group: string
  logo_url: string | null
  website_url: string | null
  in_store: boolean
  online: boolean
  towns: string[]
  /** Set when the shop's card works at one location only: the winner picks it. */
  locations: { id: string; label: string | null; street: string | null; city: string | null }[] | null
  quantity_left: number | null
}

export interface PrizeBrand {
  product_id: string
  name: string
  image_url: string | null
}

export interface PrizeView {
  challenge: { slug: string; title: string }
  entry: { id: string; title: string; credit_name: string; thumbnail_url: string | null }
  prize: { label: string; amount: string; amount_cents: number }
  first_name: string
  /** A 13-to-17 winner: the parent who said OK is choosing. */
  parent: boolean
  to: string
  confirmed: boolean
  pick_by: string
  state: PrizeState
  picked: { name: string; brand: boolean; logo_url: string | null; website_url: string | null; in_store: boolean; online: boolean } | null
  shops: PrizeShop[]
  brands: PrizeBrand[]
}

export interface PrizeCard {
  merchant_name: string | null
  symbology: 'qr' | 'code128' | null
  payload: string | null
  card_number: string | null
  pin: string | null
  wallet_url: string | null
  google_wallet_url: string | null
  hosted_page_url: string | null
  balance_url: string | null
  code_last4: string | null
}

export type PrizeLink = { r: string; k: string }

export const readPrize = (l: PrizeLink) => post<PrizeView>({ action: 'prize_read', reward_id: l.r, key: l.k })
export const pickPrize = (l: PrizeLink, pick: { merchant_id?: string; location_id?: string | null; product_id?: string; confirm: boolean }) =>
  post<PrizeView>({ action: 'prize_pick', reward_id: l.r, key: l.k, ...pick })
export const openCard = (l: PrizeLink) => post<PrizeCard & { ok: true }>({ action: 'prize_card', reward_id: l.r, key: l.k })

/** The order the shop kinds show in, as on the Walk/Ride Day page. */
export const GROUPS = [
  'bakery_cafe', 'restaurant_bar', 'brewery_taproom', 'books_records', 'bike_shop', 'grocer_market',
  'plants_garden', 'home_goods', 'craft_supply', 'refill_zero_waste', 'thrift_secondhand', 'services_repair', 'other',
] as const
export type Group = (typeof GROUPS)[number]
export const groupOf = (g: string): Group => ((GROUPS as readonly string[]).includes(g) ? g : 'other') as Group

// ---- Code 128 (set B), for a Square card's barcode at the register ----

const PATTERNS = [
  '212222', '222122', '222221', '121223', '121322', '131222', '122213', '122312', '132212', '221213',
  '221312', '231212', '112232', '122132', '122231', '113222', '123122', '123221', '223211', '221132',
  '221231', '213212', '223112', '312131', '311222', '321122', '321221', '312212', '322112', '322211',
  '212123', '212321', '232121', '111323', '131123', '131321', '112313', '132113', '132311', '211313',
  '231113', '231311', '112133', '112331', '132131', '113123', '113321', '133121', '313121', '211331',
  '231131', '213113', '213311', '213131', '311123', '311321', '331121', '312113', '312311', '332111',
  '314111', '221411', '431111', '111224', '111422', '121124', '121421', '141122', '141221', '112214',
  '112412', '122114', '122411', '142112', '142211', '241211', '221114', '413111', '241112', '134111',
  '111242', '121142', '121241', '114212', '124112', '124211', '411212', '421112', '421211', '212141',
  '214121', '412121', '111143', '111341', '131141', '114113', '114311', '411113', '411311', '113141',
  '114131', '311141', '411131', '211412', '211214', '211232', '2331112',
]

/** An SVG of `text` as a Code 128 barcode, or null if it has characters set B can't carry. */
export function code128Svg(text: string, height = 88): string | null {
  if (!text || [...text].some((c) => c.charCodeAt(0) < 32 || c.charCodeAt(0) > 126)) return null
  const codes = [104, ...[...text].map((c) => c.charCodeAt(0) - 32)]
  const check = codes.reduce((sum, c, i) => sum + c * (i === 0 ? 1 : i), 0) % 103
  const seq = [...codes, check, 106].map((c) => PATTERNS[c]).join('')
  const quiet = 10
  let x = quiet
  const bars: string[] = []
  for (let i = 0; i < seq.length; i++) {
    const w = Number(seq[i])
    if (i % 2 === 0) bars.push(`<rect x="${x}" y="0" width="${w}" height="${height}"/>`)
    x += w
  }
  const width = x + quiet
  // width/height 100%: without them the browser sizes the picture from its shape and it grows past its box
  // over the card number (Keith 2026-12-09, on the Cambridge Bicycle test card).
  return `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 ${width} ${height}" preserveAspectRatio="none" role="img" aria-label="${text.replace(/"/g, '')}"><rect width="${width}" height="${height}" fill="#fff"/><g fill="#191A2E">${bars.join('')}</g></svg>`
}
