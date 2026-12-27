import { Arrow } from '../components/Button.jsx'
import Steps from '../components/Steps.jsx'
import { rich } from '../components/rich.jsx'
import { gate } from './reportCopy.js'

// Over the locked report: its lower part goes dark as they scroll, and this comes up from there. How far they are is --down, 0 to 1,
// which ReportFrame sets. summary: what the server lets everybody see. price: what the cheapest way in costs.
export default function PayGate({ summary, price, action, onPay }) {
  const words = gate(summary)
  if (!words) return null
  return (
    <div className="pay-gate">
      <section className="pay-gate-card" aria-label={words.title}>
        <Steps />
        <h3>{words.title}</h3>
        <p>{rich(words.text)}</p>
        <div><button type="button" className="button button-solid" onClick={onPay}>{action}<Arrow /></button>{price && <small>{price}</small>}</div>
      </section>
    </div>
  )
}
