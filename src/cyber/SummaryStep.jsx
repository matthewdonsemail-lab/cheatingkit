import DayBars from '../components/visuals/DayBars.jsx'
import bug from './pixelarticons/bug.svg?raw'

const count = (n, one, more = `${one}s`) => `${n.toLocaleString('en')} ${n === 1 ? one : more}`
// Pixelarticons (MIT). An image can't take the page's colour, so the green goes in here.
const BUG = `data:image/svg+xml,${encodeURIComponent(bug.replace('currentColor', '#54d483'))}`
const TALLEST = 80 // pixels

// The landing's day by day chart, with a bar for each level. It ends on the worst one.
function Levels({ severity, levels: inside }) {
  const levels = ['low', 'medium', 'high', 'critical'].filter((level) => severity[level])
  const most = Math.max(...levels.map((level) => severity[level]))
  const names = levels.map((level) => `${severity[level].toLocaleString('en')} ${level}`)
  const bars = levels.map((level, index) => {
    const tall = Math.max(6, (severity[level] / most) * TALLEST)
    return { base: tall * 0.75, [index === levels.length - 1 ? 'hot' : 'cap']: tall * 0.25 }
  })
  const total = levels.reduce((sum, level) => sum + severity[level], 0)
  const details = levels.map((level) => {
    const share = (severity[level] / total) * 100
    return {
      icon: BUG,
      figure: severity[level].toLocaleString('en'),
      caption: `${level} severity`,
      rows: [
        ['Share of all', share < 1 ? 'under 1%' : `${Math.round(share)}%`],
        ['Fix available', `${inside[level].fixable.toLocaleString('en')} of ${severity[level].toLocaleString('en')}`],
        ['Components', inside[level].components.toLocaleString('en')],
      ],
    }
  })
  return <DayBars bars={bars} axis={names} label={names.at(-1)} unit={1} once details={details} aria-label={`Known vulnerabilities: ${names.join(', ')}.`} />
}

// Version 1. It only has the counts the server's allowlist lets through.
export default function SummaryStep({ summary }) {
  const { cves, severity, levels, affected, fixable, keys, keysUnchecked, hasApp, hasSite, components, endpoints, thirdParty } = summary
  const rows = [
    (hasApp || cves > 0) && ['Known problems', cves ? `${count(cves, 'known vulnerability', 'known vulnerabilities')} in ${count(affected, 'component')}` : 'None found', cves > 0],
    cves > 0 && ['Ready to fix', `${fixable.toLocaleString('en')} have a fixed version to upgrade to`],
    ['Keys to rotate', keys ? count(keys, 'key') : 'None found', keys > 0],
    hasApp && ['In your app', count(components, 'component')],
    hasSite && ['Your website’s code names', `${count(endpoints, 'endpoint')}, ${thirdParty.toLocaleString('en')} third-party`],
  ].filter(Boolean)
  return (
    <>
      {cves > 0 && (
        <Levels severity={severity} levels={levels} />
      )}
      <dl className="wizard-facts">
        {rows.map(([label, value, open]) => <div key={label}><dt>{label}</dt><dd className={open ? 'is-open' : undefined}>{value}</dd></div>)}
      </dl>
      {keysUnchecked && <p>Some possible keys haven’t been checked yet, so they aren’t counted here.</p>}
    </>
  )
}
