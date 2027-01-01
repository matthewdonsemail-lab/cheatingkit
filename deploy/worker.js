// Serves cyber.cheatingkit.com and breach.cheatingkit.com from Cloudflare, so the pages stay up when node03 is off.
// Cloudflare answers with the built page by itself and only asks this for the rest: /api/, and files an older page had.
// That goes on to node03 through its tunnel, as it always did. When node03 is back, so are the reports.
const AWAY = (status) => status === 502 || status === 504 || (status >= 520 && status <= 530)

const gone = (request) => new URL(request.url).pathname.startsWith('/api/')
  // 'offline' is a word the pages know: they say so, and a check that is going on looks again.
  ? Response.json({ error: 'offline' }, { status: 503, headers: { 'Cache-Control': 'no-store', 'Retry-After': '60' } })
  : new Response('Not found', { status: 404, headers: { 'Cache-Control': 'no-store' } })

export default {
  async fetch(request) {
    const headers = new Headers(request.headers)
    // node03 counts tries for each visitor by this address, so nobody gets to choose theirs.
    headers.set('X-Real-IP', request.headers.get('CF-Connecting-IP') || '')
    try {
      const answer = await fetch(new Request(request, { headers, redirect: 'manual' }))
      const ours = (answer.headers.get('Content-Type') || '').startsWith('application/json')     // node03 said it, not the tunnel
      return AWAY(answer.status) && !ours ? gone(request) : answer
    } catch {
      return gone(request)
    }
  },
}
