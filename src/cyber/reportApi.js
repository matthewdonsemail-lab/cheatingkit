// Calls to CyberKit's report server. The website and code only ever go in a
// request body. A failed call throws an Error whose message is the server's word for it.
async function ask(path, body) {
  let response
  try {
    response = await fetch(`/api/${path}`, body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : undefined)
  } catch {
    throw new Error('offline')
  }
  if (response.ok) return response
  throw new Error((await response.json().catch(() => ({}))).error || 'failed')
}
const json = async (path, body) => (await ask(path, body)).json()

export const getSession = () => json('session')
// The ones without a level are counted in low, which reads as harmless. When the answer names them, they get their own.
export const unknownApart = (summary) => {
  const { severity, levels, unknown } = summary
  if (!unknown?.count) return summary
  const { count, fixable, components, lowComponents } = unknown
  return {
    ...summary,
    severity: { ...severity, low: severity.low - count, unknown: count },
    levels: { ...levels, low: { fixable: levels.low.fixable - fixable, components: lowComponents }, unknown: { fixable, components } },
  }
}
export const getSummary = async () => unknownApart(await json('summary'))
export const enter = (website, code, email) => json('enter', { website, code, ...(email && { email }) })
export const startDns = (website) => json('dns/start', { website })
export const checkDns = () => json('dns/check', {})
// Somebody who comes by themselves: a code to their work email, and back.
export const startEmail = (website, email) => json('email/start', { website, email })
export const checkEmail = (code) => json('email/check', { code })
// Their check on our server: ask for it, see how far it is, open it when it is ready.
export const startCheck = (website) => json('check', { website })
export const lookAtCheck = () => json('check')
export const openCheck = () => json('check/open', {})
export const leave = () => json('leave', {})
// Paying. checkout and billing answer with an address at Stripe; checkPayment asks Stripe, not this browser.
// The payment step is open. Our server can't see that by itself. An older one doesn't know it, and nothing waits for it.
export const atPayment = () => ask('step', { step: 'pay' }).catch(() => {})
export const saveReader = (reader) => json('reader', reader)
export const checkPromo = (code) => json('promo', { code })
export const checkout = (plan, promo) => json('checkout', { plan, ...(promo && { promo }) })
export const checkPayment = () => json('checkout/check', {})
export const billing = () => json('billing', {})
export const getReport = async () => (await ask('report')).text()
export const getFixes = async () => (await ask('fixes')).text()
export const SAVE = '/api/report?save'

// Calls onEvent({ step, state, percent }) for each line as it arrives.
export async function run(onEvent) {
  const reader = (await ask('run', {})).body.pipeThrough(new TextDecoderStream()).getReader()
  let rest = ''
  let last = null
  for (;;) {
    const { value, done } = await reader.read()
    if (done) break
    const lines = (rest + value).split('\n')
    rest = lines.pop()
    for (const line of lines.filter(Boolean)) {
      last = JSON.parse(line)
      await onEvent(last)
    }
  }
  if (last?.step !== 'all' || last.state !== 'done') throw new Error('failed')
}
