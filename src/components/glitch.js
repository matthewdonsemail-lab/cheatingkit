const NOISE = '#%&/<>$*+='
export const FRAMES = 9

// One moment between two words: letters break up from the left, then settle into the next word. pick() gives 0 to 1.
export function glitch(from, to, frame, pick = Math.random) {
  if (frame <= 0) return from
  if (frame >= FRAMES) return to
  const settled = Math.floor((frame / FRAMES) * to.length)
  const broken = Math.ceil((frame / (FRAMES / 2)) * from.length)
  const long = Math.round(from.length + (to.length - from.length) * (frame / FRAMES))
  return Array.from({ length: Math.max(long, settled) }, (_, n) => {
    if (n < settled) return to[n]
    return n < broken || n >= from.length ? NOISE[Math.floor(pick() * NOISE.length)] : from[n]
  }).join('')
}
