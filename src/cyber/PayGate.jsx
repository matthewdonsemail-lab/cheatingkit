import { useEffect } from 'react'
import { Arrow } from '../components/Button.jsx'
import Steps from '../components/Steps.jsx'
import { rich } from '../components/rich.jsx'
import { gate } from './reportCopy.js'
import { track } from '../components/track.js'

// Over the locked report: its lower part goes dark as they scroll, and this comes up from there. How far they are is --down, 0 to 1,
// which ReportFrame sets. part: the locked part they are at, { id, count, what }, and the box says what is behind it. summary: what the server lets everybody see. price: what the cheapest way in costs.
export default function PayGate({ summary, part, price, action, onPay }) {
  const words = gate(summary)
  const at = part?.id
  useEffect(() => { if (at) track('pay_box_seen', { part: at }) }, [at])
  if (!words) return null
  return (
    <div className="pay-gate">
      <section className="pay-gate-card" aria-label={words.title}>
        <Steps />
        <h3>{words.title}</h3>
        <p>{rich(words.text)}</p>
        {part?.count && <p key={part.id} className="pay-gate-part"><b>{part.count}.</b> {part.what}</p>}
        <div><button type="button" className="button button-solid" onClick={onPay}>{action}<Arrow /></button>{price && <small>{price}</small>}</div>
      </section>
    </div>
  )
}
