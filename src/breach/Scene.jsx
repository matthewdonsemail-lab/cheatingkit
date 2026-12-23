import PeopleScene from './PeopleScene.jsx'

// The wizard's picture: the same team as the hero, so the two read as one place.
export default function Scene() {
  return <div className="work-view wizard-scene" aria-hidden="true"><PeopleScene mid={0.62} tall={0.47} /></div>
}
