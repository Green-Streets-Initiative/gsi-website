import 'server-only'

/*
 * The street-sign email layout (the default for every email since Keith,
 * 2026-10-19), ported from Shift's _shared/email-layout-street.ts the same
 * way lib/employer/team-challenge-email.ts does: forest headline panel,
 * Overpass headline, pale green-white ground, navy body, GSI footer. For
 * messages a person asked for (transactional), so no unsubscribe link.
 * First used by the trail "Send this trail to my phone" email (PLG L-29).
 */

const BRAND = 'https://xyqcpgwbqrhykpgpqbdi.supabase.co/storage/v1/object/public/brand-assets'
const C = { ground: '#F4F8EE', forest: '#2D6A4F', navy: '#191A2E', ink: '#4A4D68' }
const BODY = "'Trebuchet MS', 'Lucida Grande', Verdana, sans-serif"
const HEAD = "Overpass, 'Trebuchet MS', 'Lucida Grande', Verdana, sans-serif"
const INFO = 'info@gogreenstreets.org'

export function escapeHtml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

export const emailP = (html: string, extra = '') =>
  `<p style="margin:0 0 14px;font-family:${BODY};font-size:16px;line-height:1.55;color:${C.navy};${extra}">${html}</p>`

export const emailButton = (href: string, label: string) =>
  `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:6px 0 18px;"><tr><td bgcolor="${C.navy}" style="border-radius:999px;">` +
  `<a href="${href}" style="display:inline-block;padding:14px 28px;font-family:${BODY};font-size:17px;font-weight:bold;color:#FFFFFF;text-decoration:none;border-radius:999px;">${label}</a>` +
  `</td></tr></table>`

/** A full-width photo with explicit width and height (Apple Mail ignores CSS-only sizing). */
export const emailPhoto = (src: string, alt: string, credit?: string | null, height = 300) =>
  `<img src="${src}" alt="${escapeHtml(alt)}" width="552" height="${height}" style="display:block;width:100%;max-width:552px;height:auto;border:0;border-radius:14px;margin:0 0 ${credit ? 6 : 18}px;" />` +
  (credit ? `<p style="margin:0 0 18px;font-family:${BODY};font-size:12px;line-height:1.4;color:${C.ink};">${escapeHtml(credit)}</p>` : '')

export function streetEmail(opts: { headline: string; sub?: string; preheader?: string; bodyHtml: string }): string {
  const gsi = `<img src="${BRAND}/gsi-wordmark-transparent-648.png" alt="Green Streets Initiative" width="195" height="28" style="display:block;width:195px;height:28px;border:0;margin:0 0 4px;" />`
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link href="https://fonts.googleapis.com/css2?family=Overpass:wght@800&display=swap" rel="stylesheet"></head>
<body style="margin:0;padding:0;background:${C.ground};">
${opts.preheader ? `<div style="display:none;max-height:0;overflow:hidden;mso-hide:all;">${opts.preheader}</div>` : ''}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${C.ground}" style="background:${C.ground};">
<tr><td align="center" style="padding:28px 16px 36px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px;">
  <tr><td style="padding:0 4px 18px;"><img src="${BRAND}/shift-wordmark-dark.png?v=20260422" alt="Shift" width="79" height="26" style="display:block;width:79px;height:26px;border:0;" /></td></tr>
  <tr><td bgcolor="${C.forest}" style="background:${C.forest};border-radius:18px;padding:28px 28px 30px;">
    <h1 style="margin:0;font-family:${HEAD};font-size:32px;line-height:1.08;font-weight:800;color:#FFFFFF;">${opts.headline}</h1>
    ${opts.sub ? `<p style="margin:14px 0 0;font-family:${BODY};font-size:17px;line-height:1.45;color:#FFFFFF;">${opts.sub}</p>` : ''}
  </td></tr>
  <tr><td style="padding:28px 4px 8px;">${opts.bodyHtml}</td></tr>
  <tr><td style="padding:18px 4px 0;border-top:2px solid ${C.navy};font-family:${BODY};font-size:13px;line-height:1.6;color:${C.ink};">
    ${gsi}
    <p style="margin:0;"><b style="color:${C.navy};">Shift</b> is a project of <b style="color:${C.forest};">Green Streets</b> <span style="color:${C.navy};">Initiative</span>, a 501(c)(3) nonprofit.</p>
    <p style="margin:4px 0 0;">519 Somerville Ave, Ste 2, Box 103, Somerville, MA 02143 &middot; <a href="mailto:${INFO}" style="color:${C.ink};">${INFO}</a></p>
  </td></tr>
</table>
</td></tr></table>
</body></html>`
}
