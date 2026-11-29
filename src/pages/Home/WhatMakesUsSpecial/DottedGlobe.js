// DottedGlobe.js - a slowly turning dotted globe drawn on a <canvas>.
// Real continents (from globeLand.js), glowing latitude / longitude lines, bright coastlines.
// No libraries. Pauses when off screen or when the tab is hidden.
import { isLand } from './globeLand.js'

const TO_RAD = Math.PI / 180

/* ---------- Look & feel: tune here ---------- */
const DEFAULTS = {
  tilt: 28,          // degrees the north pole leans toward you (0 = side view, 90 = top view)
  startLon: -120,    // longitude facing you at the start (-120 = North America)
  speed: 5,          // degrees per second (0 = no spin)
  gridStep: 15,      // degrees between latitude / longitude lines
  dot: 1.25,         // size of a land dot in css px
  sizeX: 0.88,       // globe centre, as a fraction of the tile width  (0.88 = near the right edge)
  sizeY: 1.0,        // globe centre, as a fraction of the tile height (1.0 = on the bottom edge)
  radius: 0.95,      // globe radius as a multiple of the tile height
  minWidth: 0,       // globe radius is at least this fraction of the tile width (0 = off)
}

export class DottedGlobe {
  constructor(canvas, options = {}) {
    this.canvas = canvas
    this.ctx = canvas.getContext('2d')
    this.o = { ...DEFAULTS, ...options }

    this.rot = -this.o.startLon * TO_RAD   // spin angle (radians)
    this.w = 0
    this.h = 0
    this.dpr = 1
    this.R = 0
    this.cx = 0
    this.cy = 0
    this.pts = null        // land points: [x, y, z, coast] flattened
    this.raf = 0
    this.last = 0
    this.visible = true
    this.destroyed = false
    this.reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    this.onVisibility = () => { if (!document.hidden) this.start() }
    document.addEventListener('visibilitychange', this.onVisibility)

    this.ro = new ResizeObserver(() => this.resize())
    this.ro.observe(canvas)

    this.io = new IntersectionObserver(([entry]) => {
      this.visible = entry.isIntersecting
      if (this.visible) this.start()
    })
    this.io.observe(canvas)

    this.resize()
    this.start()
  }

  /* ----- sizing ----- */
  resize() {
    const w = this.canvas.clientWidth
    const h = this.canvas.clientHeight
    if (!w || !h) return
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    this.w = w
    this.h = h
    this.dpr = dpr
    this.canvas.width = Math.round(w * dpr)
    this.canvas.height = Math.round(h * dpr)
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

    const { sizeX, sizeY, radius, minWidth } = this.o
    this.R = Math.max(h * radius, w * minWidth)
    this.cx = w * sizeX
    this.cy = h * sizeY

    this.buildPoints()
    this.draw()
    if (this.reduced) return
    this.start()
  }

  /* Evenly spread points over the sphere (Fibonacci spiral); keep only the ones on land. */
  buildPoints() {
    const spacing = Math.min(6.5, Math.max(3.4, this.R / 62))
    const n = Math.min(60000, Math.round((4 * Math.PI * this.R * this.R) / (spacing * spacing)))
    const golden = Math.PI * (3 - Math.sqrt(5))
    const out = []
    const d = 1.6 // degrees: how far to look for sea when marking coastline points

    for (let i = 0; i < n; i++) {
      const y = 1 - (2 * (i + 0.5)) / n
      const r = Math.sqrt(1 - y * y)
      const phi = i * golden
      const x = Math.cos(phi) * r
      const z = Math.sin(phi) * r

      const lat = Math.asin(y) / TO_RAD
      const lon = Math.atan2(x, z) / TO_RAD
      if (!isLand(lat, lon)) continue

      const k = d / Math.max(Math.cos(lat * TO_RAD), 0.25)
      const coast =
        !isLand(lat + d, lon) || !isLand(lat - d, lon) || !isLand(lat, lon + k) || !isLand(lat, lon - k)
      out.push(x, y, z, coast ? 1 : 0)
    }
    this.pts = Float32Array.from(out)
  }

  /* ----- loop ----- */
  start() {
    if (this.reduced || this.destroyed || this.raf) return
    if (!this.visible || document.hidden) return
    this.raf = requestAnimationFrame((t) => this.frame(t))
  }

  frame(now) {
    this.raf = 0
    const dt = this.last ? Math.min((now - this.last) / 1000, 0.05) : 0
    this.last = now
    this.rot += this.o.speed * TO_RAD * dt
    this.draw()
    if (this.visible && !document.hidden && !this.destroyed) {
      this.raf = requestAnimationFrame((t) => this.frame(t))
    } else {
      this.last = 0
    }
  }

  destroy() {
    this.destroyed = true
    if (this.raf) cancelAnimationFrame(this.raf)
    this.ro.disconnect()
    this.io.disconnect()
    document.removeEventListener('visibilitychange', this.onVisibility)
  }

  /* ----- drawing ----- */
  draw() {
    const { ctx, w, h, R, cx, cy } = this
    if (!w || !this.pts) return

    ctx.clearRect(0, 0, w, h)

    const tilt = this.o.tilt * TO_RAD
    const cosR = Math.cos(this.rot)
    const sinR = Math.sin(this.rot)
    const cosT = Math.cos(tilt)
    const sinT = Math.sin(tilt)

    // globe-frame point -> screen. returns [sx, sy, depth]
    const project = (x, y, z, out) => {
      const x1 = x * cosR + z * sinR
      const z1 = -x * sinR + z * cosR
      const y2 = y * cosT - z1 * sinT
      const z2 = y * sinT + z1 * cosT
      out[0] = cx + R * x1
      out[1] = cy - R * y2
      out[2] = z2
    }
    const p = [0, 0, 0]

    /* 1. sphere body */
    const body = ctx.createRadialGradient(cx - R * 0.25, cy - R * 0.4, R * 0.1, cx, cy, R)
    body.addColorStop(0, '#0d141b')
    body.addColorStop(1, '#020305')
    ctx.fillStyle = body
    ctx.beginPath()
    ctx.arc(cx, cy, R, 0, Math.PI * 2)
    ctx.fill()

    /* 2. atmosphere glow just outside the edge */
    const halo = ctx.createRadialGradient(cx, cy, R * 0.985, cx, cy, R * 1.07)
    halo.addColorStop(0, 'rgba(170, 195, 255, 0.16)')
    halo.addColorStop(1, 'rgba(170, 195, 255, 0)')
    ctx.fillStyle = halo
    ctx.beginPath()
    ctx.arc(cx, cy, R * 1.07, 0, Math.PI * 2)
    ctx.fill()

    /* 3. latitude / longitude lines (only the front half) */
    ctx.lineWidth = 1
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)'
    ctx.beginPath()
    const step = this.o.gridStep
    const seg = 4 // degrees between points along a line

    const line = (pointAt, from, to) => {
      let pen = false
      for (let a = from; a <= to + 0.001; a += seg) {
        const [x, y, z] = pointAt(a)
        project(x, y, z, p)
        if (p[2] > 0.02) {
          if (pen) ctx.lineTo(p[0], p[1])
          else { ctx.moveTo(p[0], p[1]); pen = true }
        } else {
          pen = false
        }
      }
    }
    // latitude circles
    for (let lat = -90 + step; lat < 90; lat += step) {
      const la = lat * TO_RAD
      const r = Math.cos(la)
      const y = Math.sin(la)
      line((lon) => [Math.sin(lon * TO_RAD) * r, y, Math.cos(lon * TO_RAD) * r], 0, 360)
    }
    // meridians
    for (let lon = 0; lon < 360; lon += step) {
      const lo = lon * TO_RAD
      line((lat) => {
        const la = lat * TO_RAD
        return [Math.sin(lo) * Math.cos(la), Math.sin(la), Math.cos(lo) * Math.cos(la)]
      }, -90, 90)
    }
    ctx.stroke()

    /* 4. land dots, shaded by depth, coastline brighter */
    const pts = this.pts
    const s = this.o.dot
    const LEVELS = 6
    const buckets = Array.from({ length: LEVELS * 2 }, () => [])

    for (let i = 0; i < pts.length; i += 4) {
      project(pts[i], pts[i + 1], pts[i + 2], p)
      const z = p[2]
      if (z <= 0.02) continue
      const sx = p[0]
      const sy = p[1]
      if (sx < -2 || sx > w + 2 || sy < -2 || sy > h + 2) continue   // outside the tile
      const level = Math.min(LEVELS - 1, Math.floor(Math.pow(z, 0.55) * LEVELS))
      buckets[level + (pts[i + 3] ? LEVELS : 0)].push(sx, sy)
    }

    for (let b = 0; b < buckets.length; b++) {
      const list = buckets[b]
      if (!list.length) continue
      const coast = b >= LEVELS
      const level = b % LEVELS
      const depth = (level + 0.5) / LEVELS
      const alpha = coast ? 0.35 + 0.65 * depth : 0.12 + 0.5 * depth
      const size = coast ? s * 1.35 : s
      ctx.fillStyle = `rgba(255, 255, 255, ${alpha.toFixed(3)})`
      ctx.beginPath()
      for (let i = 0; i < list.length; i += 2) {
        ctx.rect(list[i] - size / 2, list[i + 1] - size / 2, size, size)
      }
      ctx.fill()
    }

    /* 5. bright thin edge, like the reference */
    ctx.save()
    ctx.shadowColor = 'rgba(190, 210, 255, 0.45)'
    ctx.shadowBlur = 12
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)'
    ctx.lineWidth = 1.2
    ctx.beginPath()
    ctx.arc(cx, cy, R, 0, Math.PI * 2)
    ctx.stroke()
    ctx.restore()
  }
}