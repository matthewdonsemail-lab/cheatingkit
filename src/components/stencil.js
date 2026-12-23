// A picture as a grid of cells: 0 empty, 1 the accent, 2 white, 3 grey. draw paints it on a 100 by 100
// sheet with the pens below, and it is read back once.
export const [A, W, G] = ['#f00', '#0f0', '#00f']
export function stencil(size, draw) {
  let cells
  return (x, y) => {
    if (!cells) {
      const canvas = document.createElement('canvas')
      canvas.width = canvas.height = size
      const ctx = canvas.getContext('2d', { willReadFrequently: true })
      ctx.scale(size / 100, size / 100)
      ctx.lineJoin = 'round'
      draw(ctx)
      const { data } = ctx.getImageData(0, 0, size, size)
      cells = Uint8Array.from({ length: size * size }, (_, n) => {
        const [r, g, b, a] = data.subarray(n * 4, n * 4 + 4)
        return a < 128 ? 0 : r >= g && r >= b ? 1 : g >= b ? 2 : 3
      })
    }
    return x < 0 || y < 0 || x >= size || y >= size ? 0 : cells[y * size + x]
  }
}
// Pens: filled shapes and outlines from an SVG path.
export const fill = (ctx, pen, path) => { ctx.fillStyle = pen; ctx.fill(new Path2D(path)) }
export const line = (ctx, pen, path, width = 6) => { ctx.strokeStyle = pen; ctx.lineWidth = width; ctx.stroke(new Path2D(path)) }
export const cut = (ctx, path) => { ctx.globalCompositeOperation = 'destination-out'; ctx.fill(new Path2D(path)); ctx.globalCompositeOperation = 'source-over' }
