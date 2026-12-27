import NightPicture from './NightPicture.jsx'

// The end of a page: the front page's night and water again, with one thing left to do. art: what stands in the water (blockArt.js).
export default function NightEnding({ id, title, body, art, children }) {
  return (
    <section className="hero is-offer night-ending" id={id}>
      <div className="hero-scene"><NightPicture art={art} /></div>
      <div className="wrap">
        <div className="hero-offer">
          <h2>{title[0]}<br />{title[1]}</h2>
          <p>{body}</p>
          <div className="button-row">{children}</div>
        </div>
      </div>
    </section>
  )
}
