const AUTH_PAGE = /^\/auth(\/|\?|$)/

// Sets the page cookie when a browser loads an auth page, so the start endpoints can tell page calls from direct API calls
export default defineEventHandler((event) => {
  if (event.method !== 'GET' || !AUTH_PAGE.test(event.path)) return

  setPageCookie(event)
})
