import { Arrow } from './Button.jsx'
import GlitchWord from './GlitchWord.jsx'
import { rich } from './rich.jsx'

// Changing words sit where the first of them stands in the line.
const withWords = (line, words) => {
  if (!words) return line
  const [before, after] = line.split(words[0])
  return <>{before}<GlitchWord words={words} />{after}</>
}

// With a form it's the front page's offer: what it is, what you get and one thing to do, in one column with the picture beside it.
export default function Hero({ title, body, scene, form, offer, proof, words, children }) {
  if (form) {
    return (
      <section className="hero is-offer" id="top">
        <div className="hero-scene">{scene}</div>
        <div className="wrap">
          <div className="hero-offer">
            {offer && <a className="slab hero-also" href={offer.href}><span>{offer.text}</span><b>{offer.more}<Arrow /></b></a>}
            {proof && <div className="hero-proof"><small>{proof.label}</small><ul>{proof.funds.map(([name, beside]) => <li key={name} className="slab"><img src={proof.logos[name]} alt={beside ? '' : name} />{beside}</li>)}</ul></div>}
            <h1>{title[0]}<br />{withWords(title[1], words)}</h1>
            <p>{rich(body)}</p>
            {form}
          </div>
        </div>
      </section>
    )
  }
  return (
    <section className="hero" id="top">
      <div className="hero-scene">{scene}</div>
      <div className="wrap hero-copy">
        <h1>{title[0]}<br />{title[1]}</h1>
        <div>
          <p>{rich(body)}</p>
          <div className="button-row">{children}</div>
        </div>
      </div>
    </section>
  )
}
