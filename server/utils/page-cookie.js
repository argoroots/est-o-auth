import { createHmac, timingSafeEqual } from 'crypto'

const PAGE_COOKIE = 'oauth_page'
const PAGE_COOKIE_TTL = 3600

// Marks that this browser loaded an auth page: a timestamp signed with the server secret, no personal data
export function setPageCookie (event) {
  const time = Math.floor(Date.now() / 1000).toString()

  setCookie(event, PAGE_COOKIE, `${time}.${pageSignature(time)}`, {
    maxAge: PAGE_COOKIE_TTL,
    httpOnly: true,
    secure: !import.meta.dev,
    sameSite: 'lax',
    path: '/'
  })
}

// yes: a valid page cookie from the last hour; no: none was sent; bad: forged, malformed or expired
export function getPageCookieState (event) {
  const value = getCookie(event, PAGE_COOKIE)
  if (!value) return 'no'

  const [time = '', signature = ''] = value.split('.')
  const given = Buffer.from(signature)
  const expected = Buffer.from(pageSignature(time))
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) return 'bad'

  const age = Date.now() / 1000 - Number(time)

  return age >= 0 && age <= PAGE_COOKIE_TTL ? 'yes' : 'bad'
}

// The label keeps this signature apart from the JWTs signed with the same secret
function pageSignature (time) {
  return createHmac('sha256', useRuntimeConfig().jwtSecret).update(`page-cookie:${time}`).digest('base64url')
}
