import { glScene } from './gl.js'

// "Every app ships more than you think": your app as a see-through box, always turning. The blocks inside
// are the parts it's made of, and the orange ones need fixing.
export const drawBox = glScene(`
float hash(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
const float WALL = 1.;   // half the box
const float STEP = .46;  // from one block to the next

vec2 slab(vec3 o, vec3 d, vec3 c, float half_) {
  vec3 a = (c - half_ - o) / d, b = (c + half_ - o) / d, lo = min(a, b), hi = max(a, b);
  return vec2(max(lo.x, max(lo.y, lo.z)), min(hi.x, min(hi.y, hi.z)));
}
// The see-through wall: bright edges and a fine grid.
float wall(vec3 p) {
  vec3 q = abs(p);
  float top = max(q.x, max(q.y, q.z));
  vec2 f = top == q.x ? p.yz : top == q.y ? p.xz : p.xy;
  float edge = max(abs(f.x), abs(f.y));
  if (edge > .965) return 1.;
  vec2 g = abs(fract((f + 1.) * 2.5) - .5);
  return max(g.x, g.y) > .478 ? .3 : 0.;
}
vec2 shade(vec2 uv) {
  uv.y -= .27; // the bottom of the square is off screen
  float a = time * .32, c = cos(a), s = sin(a), tilt = .46;
  vec3 eye = vec3(0, sin(tilt), cos(tilt)) * 7.2, f = -normalize(eye), u = vec3(0, cos(tilt), -sin(tilt));
  vec3 ray = normalize(f * 3.12 + vec3(1, 0, 0) * uv.x + u * uv.y);
  mat3 spin = mat3(c, 0, s, 0, 1, 0, -s, 0, c);
  vec3 o = spin * eye, d = spin * ray, sun = spin * normalize(vec3(-.5, .8, .65));

  vec2 box = slab(o, d, vec3(0), WALL);
  if (box.x > box.y) return vec2(0.);
  float front = wall(o + d * box.x);
  if (front > .9) return vec2(.98, 2.);

  // The nearest block inside.
  float near = 99.; vec3 cell = vec3(0);
  for (int i = 0; i < 64; i++) {
    vec3 n = vec3(i % 4, (i / 4) % 4, i / 16);
    if (hash(n + 2.) < .3) continue;
    vec3 at = (n - 1.5) * STEP;
    at.y += sin(time * .8 + hash(n) * 6.28) * .022;
    vec2 k = slab(o, d, at, .165);
    if (k.x < k.y && k.x < near) { near = k.x; cell = n; }
  }
  if (near < 90.) {
    vec3 at = (cell - 1.5) * STEP; at.y += sin(time * .8 + hash(cell) * 6.28) * .022;
    vec3 q = (o + d * near - at) / .165, n = step(vec3(.999), abs(q)) * sign(q);
    float light = .14 + max(dot(n, sun), 0.) * .8;
    if (hash(cell + 9.) > .87) return vec2(light * .6 + .42 + .08 * sin(time * 2.5 + cell.x), 3.);
    return vec2(max(light, front), hash(cell + 5.) > .45 ? 2. : 1.);
  }
  float back = wall(o + d * box.y);
  if (back > .9) return vec2(.55, 1.);
  return vec2(max(front, back * .7), front > back ? 1. : 0.);
}`)
