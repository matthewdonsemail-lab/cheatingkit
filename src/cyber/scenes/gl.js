import { ASH, GREEN as ACCENT, PAPER, STEEL } from '../../components/dither.js'

// 3D pictures drawn by the graphics card, in the site's own dots. A scene is a piece of GLSL with
//   vec2 shade(vec2 uv)   x: light 0 to 1, y: tone (0 steel, 1 ash, 2 paper, 3 accent)
// uv runs -1 to 1 across the shorter side, y up. One hidden canvas draws every scene, and each scene is
// copied onto its own canvas, so it works with useCanvasLoop like any other drawing.
const HEAD = `#version 300 es
precision highp float;
uniform vec2 size; uniform float time; uniform vec3 tones[4];
out vec4 dot_;
`
const TAIL = `
float bayer(ivec2 p) {
  int v = 0;
  for (int i = 0; i < 3; i++) { int s = 2 - i; int x = (p.x >> i) & 1, y = (p.y >> i) & 1; v |= ((x ^ y) << (2 * s + 1)) | (y << (2 * s)); }
  return (float(v) + .5) / 64.;
}
void main() {
  vec2 at = vec2(gl_FragCoord.x, gl_FragCoord.y);
  vec2 lit = shade((at * 2. - size) / min(size.x, size.y));
  dot_ = lit.x > bayer(ivec2(at)) ? vec4(tones[int(lit.y + .5)], 1.) : vec4(0.);
}`
const VERTEX = '#version 300 es\nin vec2 p; void main() { gl_Position = vec4(p, 0., 1.); }'

let gl
const programs = new Map()
function build(scene) {
  const program = gl.createProgram()
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, HEAD + scene + TAIL]]) {
    const shader = gl.createShader(type)
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(shader))
  }
  gl.bindAttribLocation(program, 0, 'p')
  gl.linkProgram(program)
  return { program, at: (name) => gl.getUniformLocation(program, name) }
}
function start() {
  gl = document.createElement('canvas').getContext('webgl2', { alpha: true, antialias: false, premultipliedAlpha: true })
  if (!gl) return
  programs.clear()
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0)
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
}

// Returns draw(ctx, w, h, seconds). The scene is only compiled when it first comes on screen.
export const glScene = (scene) => (ctx, w, h, time) => {
  ctx.clearRect(0, 0, w, h)
  if (!gl || gl.isContextLost()) start()
  if (!gl) return
  if (!programs.has(scene)) programs.set(scene, build(scene))
  const { program, at } = programs.get(scene)
  const { canvas } = gl
  if (canvas.width < w || canvas.height < h) { canvas.width = Math.max(canvas.width, w); canvas.height = Math.max(canvas.height, h) }
  gl.useProgram(program)
  gl.viewport(0, 0, w, h)
  gl.uniform2f(at('size'), w, h)
  gl.uniform1f(at('time'), time)
  gl.uniform3fv(at('tones'), [STEEL, ASH, PAPER, ACCENT].flat().map((n) => n / 255))
  gl.drawArrays(gl.TRIANGLES, 0, 3)
  ctx.imageSmoothingEnabled = false
  ctx.drawImage(canvas, 0, canvas.height - h, w, h, 0, 0, w, h)
}
