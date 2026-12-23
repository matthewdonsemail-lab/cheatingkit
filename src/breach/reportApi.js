// Calls to BreachKit's report server (vector/reportServer.py). The website and code only ever go in a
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
export const enter = (website, code) => json('enter', { website, code })
export const leave = () => json('leave', {})
export const getReport = async () => (await ask('report')).text()
export const SAVE = '/api/report?save'
