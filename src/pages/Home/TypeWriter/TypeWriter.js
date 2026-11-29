export const TypeWriterContent = {
  segments: [
    { text: 'We turn ideas into ', cls: '' },
    { text: 'scroll-stopping content', cls: 'serif' },
    { text: '. Our team blends creative direction with AI to deliver visuals, posts and copy in days, not weeks.', cls: '' }
  ]
}

/* ---------- Orbit ----------
   Thin elliptical rings around the text, with a small rocket circling on one of them.
   Tune the feel here. */
export const ORBIT = {
  tilt: -9,          // degrees; negative = the right side of the rings sits higher
  speed: 0.45,       // radians per second (0.45 = one lap in about 14 s)
  scrollTurns: 1.2,  // extra laps added while you scroll through the section
  start: -2.2,       // where on the ring the rocket starts (radians)
  ride: 1,           // which ring the rocket rides: index into RINGS
}

// k = ring size relative to the biggest ring
export const RINGS = [
  { k: 1,    cls: 'outer' },
  { k: 0.84, cls: 'inner' },
]

// The rocket is drawn pointing right (0°), so no extra rotation is needed.
export const NOSE_ANGLE = 0

/* Ellipse that fits the pinned area. */
export function orbitGeometry(w, h) {
  const rx = Math.min(w * 0.4, 700)
  const ry = Math.min(h * 0.22, rx * 0.55)
  return { cx: w / 2, cy: h / 2, rx, ry }
}

/* Position, heading and depth of the rocket for angle theta on a ring of size k. */
export function orbitPoint(theta, g, k) {
  const a = (ORBIT.tilt * Math.PI) / 180
  const cos = Math.cos(a)
  const sin = Math.sin(a)
  const rx = g.rx * k
  const ry = g.ry * k

  // point on the ellipse, then rotated by the tilt
  const lx = rx * Math.cos(theta)
  const ly = ry * Math.sin(theta)
  const x = g.cx + lx * cos - ly * sin
  const y = g.cy + lx * sin + ly * cos

  // direction of travel (derivative), rotated the same way
  const dx = -rx * Math.sin(theta)
  const dy = ry * Math.cos(theta)
  const tx = dx * cos - dy * sin
  const ty = dx * sin + dy * cos

  return {
    x,
    y,
    heading: (Math.atan2(ty, tx) * 180) / Math.PI,
    depth: Math.sin(theta), // > 0 = near side (in front of the text), < 0 = far side (behind it)
  }
}

/* ---------- Stars ----------
   Scattered dots across the section. Seeded, so they are the same on every load. */
function mulberry32(seed) {
  return function () {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function makeStars(count = 90) {
  const rand = mulberry32(7)
  return Array.from({ length: count }, (_, i) => {
    const bright = i % 14 === 0                    // a few bigger, brighter ones
    const size = bright ? 2.6 + rand() * 1.2 : 1 + rand() * 1.3
    return {
      left: (rand() * 100).toFixed(2),             // % of the section
      top: (rand() * 100).toFixed(2),
      size: size.toFixed(1),
      o: (bright ? 0.8 : 0.25 + rand() * 0.5).toFixed(2),
      dur: (3 + rand() * 5).toFixed(1),            // twinkle speed, seconds
      delay: (-rand() * 8).toFixed(1),
      bright,
    }
  })
}