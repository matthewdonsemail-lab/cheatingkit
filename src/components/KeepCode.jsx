import CopyLine from './CopyLine.jsx'

// The code somebody who came by themselves gets with their results. keep: the server's answer, { code, until }.
export default function KeepCode({ keep, words }) {
  return <div className="wizard-keep"><CopyLine label={words.label} value={keep.code} /><p>{words.text(keep)}</p></div>
}
