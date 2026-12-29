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
export const promo = (code) => json('promo', { code })
export const checkout = (plan, code) => json('checkout', { plan, ...(code && { promo: code }) })
export const checkPayment = () => json('checkout/check', {})
export const billing = () => json('billing', {})
export const getReport = async () => (await ask('report')).text()
export const getFixes = async () => (await ask('fixes')).text()
// Save a copy: the report as a PDF or as the web page. The server makes the file and names it, and it comes down as a download.
// Every failure is an Error whose message is plain words for the person. An older server that makes no PDFs answers with the web page
// instead, and that is a failure too, so the menu says so and the web page can still be saved.
const WORDS = {
  busy: 'Another PDF is being made. Try again in a minute, or save the web page.',
  noPdf: 'We couldn’t make the PDF just now. You can still save the web page.',
  failed: 'We couldn’t save the report. Try again.',
  offline: 'You’re offline. Try again when you’re connected.',
}
const fallbackName = (format) => `security-report.${format === 'pdf' ? 'pdf' : 'html'}`
// The name the server gave, if it gave one: `filename="acme-security-report.pdf"`.
export const copyName = (disposition, format) => /filename="([^"]+)"/.exec(disposition || '')?.[1] || fallbackName(format)

// The file the server makes for one format, as { name, blob }. Throws an Error with the words to show.
export async function fetchCopy(format, fetcher = fetch) {
  let response
  try {
    response = await fetcher(`/api/report?save=${format}`)
  } catch {
    throw new Error(WORDS.offline)
  }
  if (!response.ok) {
    const { error } = await response.json().catch(() => ({}))
    throw new Error(error === 'busy' ? WORDS.busy : format === 'pdf' ? WORDS.noPdf : WORDS.failed)
  }
  if (format === 'pdf' && !(response.headers.get('Content-Type') || '').startsWith('application/pdf')) throw new Error(WORDS.noPdf)
  try {
    return { name: copyName(response.headers.get('Content-Disposition'), format), blob: await response.blob() }
  } catch {
    throw new Error(format === 'pdf' ? WORDS.noPdf : WORDS.failed)
  }
}

// Gives the file to the browser as a download, then lets go of it.
export async function saveCopy(format) {
  const { name, blob } = await fetchCopy(format)
  const url = URL.createObjectURL(blob)
  const link = Object.assign(document.createElement('a'), { href: url, download: name })
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 60_000)
}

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
