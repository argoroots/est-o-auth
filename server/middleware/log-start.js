const START_PATH = /^\/api\/(apple|google|id-card|smart-id|mobile-id|e-mail|phone)$/

// Logs who calls the login start endpoints (IP, User-Agent, Fetch Metadata) to tell bots from browsers; blocks nothing
export default defineEventHandler((event) => {
  if (event.method !== 'GET') return

  const match = START_PATH.exec(event.path.split('?')[0])
  if (!match) return

  const query = getQuery(event)
  const ip = getRequestIP(event, { xForwardedFor: true })
  const ua = getHeader(event, 'user-agent')
  const site = getHeader(event, 'sec-fetch-site') ?? '-'
  const mode = getHeader(event, 'sec-fetch-mode') ?? '-'
  const dest = getHeader(event, 'sec-fetch-dest') ?? '-'
  const cookie = getPageCookieState(event)

  console.info(`[start] ${match[1]} client=${logSafe(query.client_id, 50)} ip=${logSafe(ip, 50)} cookie=${cookie} site=${logSafe(site, 20)} mode=${logSafe(mode, 20)} dest=${logSafe(dest, 20)} ua=${logSafe(ua, 300)}`)
})
