import VaultScene from '../components/VaultScene.jsx'

// The wizard's picture. The exposure is already found, so the breach report doesn't morph through the
// cyber report's shapes - it keeps the landing's vault throughout, which is the credentials motif.
export default function Scene() {
  return (
    <div className="work-view wizard-scene" aria-hidden="true">
      <VaultScene />
    </div>
  )
}
