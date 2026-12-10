/**
 * A photo's credit line, for every roam and trail photo on the site.
 *
 * Unsplash photos read "Photo by <name> on Unsplash": the name links to the
 * photographer's Unsplash profile and "Unsplash" links to unsplash.com, both
 * with Unsplash's referral tags. Their API guidelines require exactly this for
 * production access (Keith 2026-10-22); it matches the app's PhotoCredit.
 * Other credits (Wikimedia, MassDOT, partners) show as given, linked when a
 * URL is known. A Creative Commons licence named at the end ("..., CC BY 4.0",
 * "..., CC0") gets its own link to the licence's page, as the licences ask
 * (CC BY 3.0 s4(a) wants the licence's address with the picture); the rest
 * links to the source (gate 2026-12-10-photo-credits).
 */

/** Credit links a thumb can hit: 24px or taller (gate 5). Pass as linkClassName where credits stand on their own. */
export const TAPPABLE_CREDIT_LINK = 'inline-block py-1 leading-[1.125rem] underline underline-offset-2'

const UTM = 'utm_source=shift&utm_medium=referral'

export function withUnsplashUtm(url: string): string {
  if (/[?&]utm_source=/.test(url)) return url
  return `${url}${url.includes('?') ? '&' : '?'}${UTM}`
}

const CC_LICENSE = /^(.*?),\s*(CC BY(?:-SA)?(?:-NC)? (\d\.\d)|CC0)(.*)$/

/** "Photo: X / Wikimedia Commons, CC BY-SA 4.0, edited" -> the source part, the licence, its page and what follows. */
export function splitLicense(text: string): { source: string; license: string; licenseUrl: string; rest: string } | null {
  const m = text.match(CC_LICENSE)
  if (!m) return null
  const [, source, license, version, rest] = m
  if (license === 'CC0') return { source, license, licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/', rest }
  const kind = license.replace(/^CC /, '').replace(/ \d\.\d$/, '').toLowerCase()
  return { source, license, licenseUrl: `https://creativecommons.org/licenses/${kind}/${version}/`, rest }
}

/** "Photo by Jane Doe on Unsplash" / "📷 Jane Doe / Unsplash" + a profile URL -> the name. */
export function unsplashName(text: string | null | undefined, url: string | null | undefined): string | null {
  if (!text || !url || !/unsplash\.com/.test(url)) return null
  const m = text.trim().match(/^(?:📷\s*)?(?:photo by\s+)?(.+?)\s+(?:on|\/)\s+unsplash\.?$/i)
  return m ? m[1] : null
}

export default function PhotoCredit({
  text,
  url,
  className,
  linkClassName = 'underline underline-offset-2',
}: {
  text: string | null | undefined
  url?: string | null
  className?: string
  linkClassName?: string
}) {
  if (!text) return null
  const name = unsplashName(text, url)
  if (name && url) {
    return (
      <span className={className}>
        Photo by{' '}
        <a href={withUnsplashUtm(url)} target="_blank" rel="noopener noreferrer" className={linkClassName}>
          {name}
        </a>{' '}
        on{' '}
        <a href={withUnsplashUtm('https://unsplash.com/')} target="_blank" rel="noopener noreferrer" className={linkClassName}>
          Unsplash
        </a>
      </span>
    )
  }
  const lic = splitLicense(text)
  if (lic) {
    return (
      <span className={className}>
        {/* The comma stays with the source, and the licence with "(cropped)", so no line starts with ", CC0". */}
        {(() => {
          // Only the photographer's name is a link (to the file page), like "Photo by <name> on Unsplash".
          const m = lic.source.match(/^((?:Photos?:\s*)?)(.+?)(\s*\/\s*Wikimedia Commons)$/)
          const link = (label: string) =>
            url ? (
              <a href={url} target="_blank" rel="noopener noreferrer" className={linkClassName}>
                {label}
              </a>
            ) : (
              label
            )
          return m ? (
            <>
              {m[1]}
              <span className="whitespace-nowrap">
                {link(m[2])}
                {m[3]},
              </span>
            </>
          ) : (
            <span className="whitespace-nowrap">
              {link(lic.source)},
            </span>
          )
        })()}{' '}
        <span className="whitespace-nowrap">
          <a href={lic.licenseUrl} target="_blank" rel="noopener noreferrer license" className={linkClassName}>
            {lic.license}
          </a>
          {lic.rest}
        </span>
      </span>
    )
  }
  return (
    <span className={className}>
      {url ? (
        <a href={url} target="_blank" rel="noopener noreferrer" className={linkClassName}>
          {text}
        </a>
      ) : (
        text
      )}
    </span>
  )
}
