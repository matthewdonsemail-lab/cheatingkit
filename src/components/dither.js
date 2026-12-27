// Shared ordered-dither painter. Scenes return a light level and set `tone`,
// so every picture on the site uses the same dots and the same palette.
const BAYER = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21].map((n) => (n + 0.5) / 64)

export const INK = [12, 12, 12]
export const STEEL = [72, 72, 72]
export const ASH = [140, 140, 140]
export const PAPER = [250, 250, 250]
export const GREEN = [84, 212, 131] // the accent; a sister site changes it with tint()

// Each product has its own accent on the same black: CheatingKit green, BreachKit blue, CyberKit orange.
// Call once, before the first render. The CSS half is --accent.
export const tint = (rgb) => {
  GREEN.splice(0, 3, ...rgb)
  const mix = (from, to, k) => css(from.map((n, i) => Math.round(n + (to[i] - n) * k)))
  SHADES.splice(0, 7, ...[0.02, 0.1, 0.2, 0.36, 0.62, 1].map((k) => mix(INK, rgb, k)), mix(rgb, PAPER, 0.6))
}
const css = (rgb) => `#${rgb.map((n) => n.toString(16).padStart(2, '0')).join('')}`
// The accent as a CSS colour, for canvases that aren't dithered. alpha: two hex digits.
export const accent = (alpha = '') => css(GREEN) + alpha
// The accent from nearly black to nearly white.
export const SHADES = ['#0f1311', '#14241b', '#1b3a28', '#27593b', '#368a58', '#54d483', '#b9f0cd']

export const hash = (x, y) => {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453
  return n - Math.floor(n)
}

// One picture's dots, kept between frames so each draw doesn't allocate them again.
const buffers = new WeakMap()
export const bufferFor = (ctx, w, h) => {
  let one = buffers.get(ctx)
  if (one?.image.width !== w || one.image.height !== h) {
    const image = ctx.createImageData(w, h)
    one = { image, dots: new Uint32Array(image.data.buffer) }
    buffers.set(ctx, one)
  }
  return one
}
const pack = (tone) => ((255 << 24) | (tone[2] << 16) | (tone[1] << 8) | tone[0]) >>> 0

// For pictures that mostly stand still. What make(...size) works out is kept for each canvas
// until its size changes, and is freed with the canvas.
export const oncePerSize = (make) => {
  const kept = new WeakMap()
  return (ctx, ...size) => {
    const key = size.join()
    if (kept.get(ctx)?.key !== key) kept.set(ctx, { key, made: make(...size) })
    return kept.get(ctx).made
  }
}

// A single dot as dither() below would draw it, from its light or from a shade.
export const dotOf = (x, y, light, tone, background = null) => {
  const seen = light > BAYER[(y & 7) * 8 + (x & 7)] ? tone : background
  return seen ? pack(seen) : 0
}
const out = { tone: PAPER }
export const dotAt = (x, y, shade, background = INK) => {
  out.tone = PAPER
  const light = shade(x, y, out)
  return dotOf(x, y, light, out.tone, background)
}

// shade(x, y, out) returns 0..1 and may set out.tone. Pass background null for
// transparent gaps. span(y, range) can narrow a row to range[0]..range[1], when the
// rest of it is known to be empty.
export function dither(ctx, w, h, shade, background = INK, span = null) {
  const { image, dots } = bufferFor(ctx, w, h)
  dots.fill(background ? pack(background) : 0)
  const out = { tone: PAPER }
  const range = [0, w]
  for (let y = 0; y < h; y++) {
    if (span) span(y, range)
    const row = (y & 7) * 8
    for (let x = range[0]; x < range[1]; x++) {
      out.tone = PAPER
      if (shade(x, y, out) > BAYER[row + (x & 7)] && out.tone) dots[y * w + x] = pack(out.tone)
    }
  }
  ctx.putImageData(image, 0, 0)
}

// Every shade a set of ramps can give, looked up by ramp, place in the 8 by 8 pattern and lightness (0 to 255).
export function shadeTable(ramps) {
  const table = new Uint32Array(ramps.length << 14)
  ramps.forEach((shades, n) => {
    const packed = shades.map(pack)
    for (let place = 0; place < 64; place++) {
      for (let light = 0; light < 256; light++) {
        const v = (light / 255) * (shades.length - 1)
        const low = Math.floor(v)
        table[(n << 14) | (place << 8) | light] = packed[v - low > BAYER[place] ? low + 1 : low]
      }
    }
  })
  return table
}
// A picture whose dots each lie between two neighbouring shades of a ramp, so skies and water fade smoothly.
// value: lightness of each dot, 0 to 255. ramp: which ramp it takes its shades from.
export function ditherRamps(ctx, w, h, value, ramp, table) {
  const { image, dots } = bufferFor(ctx, w, h)
  for (let y = 0, at = 0; y < h; y++) {
    const row = (y & 7) << 3
    for (let x = 0; x < w; x++, at++) dots[at] = table[(ramp[at] << 14) | ((row | (x & 7)) << 8) | value[at]]
  }
  ctx.putImageData(image, 0, 0)
}
