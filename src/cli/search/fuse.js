// Evidence fusion of several retrievers, as log's conversation search does it
// (Dempster-Shafer combination, after BayesRAG, arXiv 2601.07329 appendix A.1).
// Each retriever's score becomes a belief that a chunk is relevant, irrelevant
// or unsure; beliefs are combined and the pignistic probability ranks the chunk.

export const bayesAlpha = 0.7
export const bayesBeta = 0.6
export const conflictMax = 0.999
export const missedNo = 0.3

const ignorance = { yes: 0, no: 0, unsure: 1 }
const weakNo = { yes: 0, no: missedNo, unsure: 1 - missedNo }

export function massOf(score, alpha = bayesAlpha, beta = bayesBeta) {
  const yes = alpha * score
  const no = beta * (1 - score)
  return { yes, no, unsure: Math.max(0, 1 - yes - no) }
}

export function combine(held, next) {
  const conflict = held.yes * next.no + held.no * next.yes
  if (conflict >= conflictMax) return { belief: { yes: 0, no: 1, unsure: 0 }, conflict }
  const rest = 1 - conflict
  return {
    conflict,
    belief: {
      yes: (held.yes * next.yes + held.yes * next.unsure + held.unsure * next.yes) / rest,
      no: (held.no * next.no + held.no * next.unsure + held.unsure * next.no) / rest,
      unsure: (held.unsure * next.unsure) / rest,
    },
  }
}

export const pignistic = (belief) => belief.yes + belief.unsure / 2

function normalized(list) {
  const scores = list.map((item) => item.score)
  const low = Math.min(...scores)
  const high = Math.max(...scores)
  return new Map(list.map((item) => [item.id, high > low ? (item.score - low) / (high - low) : 1]))
}

// lists: one [{ id, score }] per retriever. Per retriever, `trust` replaces alpha,
// `missed: 'weakNo'` counts a chunk that retriever did not return as weak evidence
// against it, and `probability: true` uses the score as is instead of min-max
// normalizing it. A retriever with an empty list abstains.
export function bayesFusion(lists, options = {}) {
  const norms = lists.map((list, which) => options.probability?.[which]
    ? new Map(list.map((item) => [item.id, Math.min(1, Math.max(0, item.score))]))
    : normalized(list))
  const ids = new Set(lists.flatMap((list) => list.map((item) => item.id)))
  const out = []
  for (const id of ids) {
    let belief = ignorance
    let conflict = 0
    for (const [which, norm] of norms.entries()) {
      const score = norm.get(id)
      const mass = score === undefined
        ? (options.missed?.[which] === 'weakNo' && lists[which].length ? weakNo : null)
        : massOf(score, options.trust?.[which] ?? bayesAlpha)
      if (!mass) continue
      const step = combine(belief, mass)
      belief = step.belief
      conflict = Math.max(conflict, step.conflict)
    }
    out.push({ id, score: pignistic(belief), conflict })
  }
  return out.sort((a, b) => b.score - a.score || String(a.id).localeCompare(String(b.id)))
}
