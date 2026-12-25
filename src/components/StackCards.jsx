import { rich } from './rich.jsx'
import Pixels from './Pixels.jsx'

const icons = {
  find: <path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5M9 9h6v6H9z" />,
  fix: <path d="M4 4h16v16H4zM8 12l3 3 5-6" />,
  teach: <path d="M4 5h7v14H4zM13 5h7v14h-7zM7 9h1M7 12h1M16 9h1M16 12h1" />,
}

export default function StackCards({ id, title, items, pattern }) {
  return (
    <section className="stack" id={id}>
      <div className="wrap">
        <h2>{title[0]}<br />{title[1]}</h2>
        <ol>
          {items.map(({ icon, name, line, points }, index) => (
            <li key={name} style={{ '--i': index }}>
              <header><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">{icons[icon]}</svg><h3>{name}</h3></header>
              <div>
                <Pixels seed={index + 1} pattern={pattern} />
                <p>{rich(line)}</p>
                <dl>{points.map(([term, text]) => <div key={term}><dt>{term}</dt><dd>{rich(text)}</dd></div>)}</dl>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
