// The cards beside the summary: one for each issue, in the landing's scene-card shape ([label, result, look] rows).
const LEVELS = ['critical', 'high', 'medium', 'low', 'unknown']
const number = (n) => n.toLocaleString('en')

// The issues to fix first by name, when the server gives them. Before the report is paid for it doesn't, so then each level gets a card with its counts.
export default function issueCards({ first = [], severity, levels, keys, keysUnchecked }) {
  const cards = first.map(({ package: title, version, fix, level, vulnerabilities, attacked, logo }) => ({
    title, logo, rows: [
      ['You ship', version], ['Known problems', number(vulnerabilities)], ['Worst one', level, level === 'critical' && 'bad'],
      attacked && ['Attacked for real', 'Yes', 'bad'], ['Upgrade to', fix, 'ok'],
    ].filter(Boolean),
  }))
  if (!cards.length) {
    for (const level of LEVELS.filter((name) => severity[name])) {
      cards.push({ title: `${number(severity[level])} ${level === 'unknown' ? 'without a level' : level}`, rows: [['Components', number(levels[level].components)], ['Fix available', `${number(levels[level].fixable)} of ${number(severity[level])}`, levels[level].fixable && 'ok']] })
    }
  }
  if (keys) cards.unshift({ title: keys === 1 ? '1 key to replace' : `${number(keys)} keys to replace`, rows: [['Who can read it', 'Anyone', 'bad'], ['Replace it', 'Now']] })
  return cards.length ? cards : [{ title: 'Your report', rows: [['Known problems', 'None found', 'ok'], ['Keys', keysUnchecked ? 'Not all checked' : 'None found', !keysUnchecked && 'ok']] }]
}
