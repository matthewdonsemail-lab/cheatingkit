// Draws the windows in docs/CHECK_FLOW.md from the state machines they run on, so the drawing can't fall behind.
// `node scripts/maintenance/flow-drawing.mjs --write` writes it; without --write it says whether it still fits (cyber/checkFlow.test.js).
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { toDirectedGraph } from 'xstate/graph'
import { breachFlow, meetFlow } from '../../src/components/flows.js'
import { checkFlow } from '../../src/cyber/checkFlow.js'

const FILE = resolve(import.meta.dirname, '../../docs/CHECK_FLOW.md')
const [FROM, TO] = ['<!-- flow:start -->', '<!-- flow:end -->']

// What each window and each move is, in words.
export const views = {
  check: { plan: 'Your check: every step', email: 'Confirm your work email', going: 'We’re reading it', late: 'Takes longer than it should', notRead: 'We couldn’t read it', ready: 'Your results are ready', enter: 'Open your report: website and code', checking: 'Checking the code', reading: 'Putting the report together', stopped: 'We had to stop', summary: 'How much we found', full: 'The report, locked or whole', pay: 'Pick a plan', paying: 'Asking Stripe' },
  breach: { enter: 'Open your report: website and code', checking: 'Checking the code', full: 'The breach report' },
  meet: { about: 'Your call', pick: 'Pick a time', booked: 'Booked' },
}
export const moves = {
  ASKED: 'website typed on the front page', EMAIL: 'confirm my email', HAVE_CODE: 'we wrote to you', START: 'email confirmed', CONFIRM_AGAIN: 'the confirmation ran out', READ: 'open it', SEND: 'send', REFUSED: 'no match', PAID: 'back from Stripe',
  SUMMARY: 'see the summary', FAILED: 'it broke', REPORT: 'see the report', PAY: 'open the whole report', OPENED: 'it opens', NEXT: 'next', BACK: 'back', EMAIL_WRONG: 'the address is wrong', BOOKED: 'book', DONE: 'done', LOOKED: '',
}
const EVERYWHERE = { SIGNED_OUT: 'Signed out, or “Finish and sign out”', REOPENED: 'Closed, then opened with the button at the top' } // said under the drawing: as lines they cross everything

const all = (node) => [node, ...node.children.flatMap(all)]
export const nodesOf = (flow) => all(toDirectedGraph(flow)).filter(({ stateNode }) => stateNode.parent)
export const edgesOf = (flow) => all(toDirectedGraph(flow)).flatMap(({ edges }) => edges).map((edge) => ({ from: edge.source, to: edge.target, event: edge.label.text }))

function draw(flow) {
  const name = (node) => node.key
  const lines = nodesOf(flow).filter(({ children }) => !children.length).map(({ stateNode }) => `  ${name(stateNode)}["${views[flow.id][name(stateNode)]}"]`)
  const inner = nodesOf(flow).filter(({ children }) => children.length)
  const first = (node) => (node.initial?.target?.length ? first(node.initial.target[0]) : node)
  const said = {}
  for (const { from, to, event } of edgesOf(flow)) {
    if (event in EVERYWHERE) { (said[event] ??= new Set()).add(views[flow.id][name(first(to))]); continue }
    if (event === 'LOOKED') continue
    const start = from.parent ? (from.initial?.target?.length ? 'node03' : name(from)) : 'page'
    lines.push(`  ${start} -->|${moves[event]}| ${name(first(to))}`)
  }
  if (inner.length) {
    lines.push('  page(["The front page"])', '  subgraph node03["The check, as far as node03 is"]', '    going --> late', '    going --> notRead', '    going --> ready', '    late --> ready', '    late --> notRead', '    notRead -->|try again| going', '  end')
  }
  return [`\`\`\`mermaid`, 'flowchart TD', ...lines, '```', ...Object.entries(said).map(([event, to]) => `\n${EVERYWHERE[event]}: goes to “${[...to].join('”, “')}”.`)].join('\n')
}

export const drawing = () => ['### Checking a website and reading the report', draw(checkFlow), '### BreachKit', draw(breachFlow), '### Booking a call', draw(meetFlow)].join('\n\n')
export const fits = () => readFileSync(FILE, 'utf8').replaceAll('\r\n', '\n').includes(`${FROM}\n${drawing()}\n${TO}`)

if (process.argv[1] && resolve(process.argv[1]) === import.meta.filename) {
  if (process.argv.includes('--write')) {
    const text = readFileSync(FILE, 'utf8').replaceAll('\r\n', '\n')
    writeFileSync(FILE, `${text.slice(0, text.indexOf(FROM))}${FROM}\n${drawing()}\n${text.slice(text.indexOf(TO))}`)
  } else if (!fits()) { console.error('docs/CHECK_FLOW.md is behind: node scripts/maintenance/flow-drawing.mjs --write'); process.exit(1) }
}
