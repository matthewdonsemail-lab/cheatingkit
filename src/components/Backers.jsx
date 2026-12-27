import { logos } from './funds/logos.js'

// Who backs companies we found problems in, each in the report's box. proof: { label, funds }.
export default function Backers({ proof }) {
  return <div className="hero-proof"><small>{proof.label}</small><ul>{proof.funds.map(([name, beside]) => <li key={name} className="slab"><img src={logos[name]} alt={beside ? '' : name} />{beside}</li>)}</ul></div>
}
