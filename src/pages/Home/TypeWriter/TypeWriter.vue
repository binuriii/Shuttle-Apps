<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import {
  TypeWriterContent as c,
  ORBIT,
  RINGS,
  NOSE_ANGLE,
  orbitGeometry,
  orbitPoint,
  makeStars,
} from './TypeWriter.js'
import './TypeWriter.css'

const root = ref(null)
const pin = ref(null)
const rocket = ref(null)
const typed = ref(0)
const finished = ref(false)
const size = ref({ w: 0, h: 0 })

const stars = makeStars(90)

const fullText = c.segments.map((s) => s.text).join('')
const total = fullText.length
const reduced =
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

const TAU = Math.PI * 2

// slice each segment so the serif styling is kept while typing
const liveSegments = computed(() => {
  let left = typed.value
  return c.segments.map((s) => {
    const text = s.text.slice(0, Math.max(left, 0))
    left -= s.text.length
    return { ...s, text }
  })
})

/* ----- Orbit rings (SVG) ----- */
const geo = computed(() => orbitGeometry(size.value.w, size.value.h))
const rings = computed(() =>
  RINGS.map((r) => ({
    cls: r.cls,
    rx: geo.value.rx * r.k,
    ry: geo.value.ry * r.k,
  })),
)

function measure() {
  const area = pin.value
  if (!area) return
  size.value = { w: area.clientWidth, h: area.clientHeight }
}

/* ----- Rocket: moves around the ring ----- */
let base = ORBIT.start   // angle that grows with time
let progress = 0         // 0 → 1 scroll progress through the section

function placeRocket() {
  const el = rocket.value
  if (!el || !size.value.w) return

  const theta = base + progress * TAU * ORBIT.scrollTurns
  const k = RINGS[ORBIT.ride].k
  const p = orbitPoint(theta, geo.value, k)

  // near side: bigger, brighter, in front of the text. far side: smaller, dimmer, behind it
  const near = (p.depth + 1) / 2
  el.style.setProperty('--fx', `${p.x.toFixed(1)}px`)
  el.style.setProperty('--fy', `${p.y.toFixed(1)}px`)
  el.style.setProperty('--fr', `${(p.heading + NOSE_ANGLE).toFixed(1)}deg`)
  el.style.setProperty('--fs', (0.8 + 0.4 * near).toFixed(3))
  el.style.setProperty('--fo', (0.45 + 0.55 * near).toFixed(3))
  el.style.zIndex = p.depth > 0 ? 2 : 0
}

let raf = 0
let last = 0
let visible = true

function frame(now) {
  raf = 0
  const dt = last ? Math.min((now - last) / 1000, 0.05) : 0
  last = now
  base += ORBIT.speed * dt
  placeRocket()
  if (visible && !document.hidden) raf = requestAnimationFrame(frame)
  else last = 0
}

function wake() {
  if (reduced) return
  if (!raf && visible && !document.hidden) raf = requestAnimationFrame(frame)
}

/* ----- Scroll: typing + ring fade-in ----- */
let ticking = false

function update() {
  ticking = false
  if (reduced) {
    typed.value = total
    finished.value = true
    placeRocket()
    return
  }
  const el = root.value
  if (!el) return
  const vh = window.innerHeight
  const rect = el.getBoundingClientRect()

  // starts when the section top reaches mid-screen, ends when the pin releases
  const range = rect.height - vh * 0.5
  progress = Math.min(Math.max((vh * 0.5 - rect.top) / range, 0), 1)

  // CSS reads --fly (0 → 1) to fade the rings in
  el.style.setProperty('--fly', progress.toFixed(4))

  // typing completes at 75% so the finished text rests on screen for a moment
  const typing = Math.min(progress / 0.75, 1)
  typed.value = Math.round(typing * total)
  finished.value = typing >= 1
}

function onScroll() {
  if (!ticking) {
    ticking = true
    requestAnimationFrame(update)
  }
}

function onResize() {
  measure()
  onScroll()
  placeRocket()
}

const onVisibility = () => { if (!document.hidden) wake() }

let io = null

onMounted(() => {
  measure()
  update()
  placeRocket()

  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('resize', onResize)
  document.addEventListener('visibilitychange', onVisibility)

  // only animate while the section is on screen
  io = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    if (visible) wake()
  })
  io.observe(root.value)

  wake()
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll)
  window.removeEventListener('resize', onResize)
  document.removeEventListener('visibilitychange', onVisibility)
  io?.disconnect()
  if (raf) cancelAnimationFrame(raf)
})
</script>

<template>
  <section ref="root" class="typewriter-section" id="typewriter">
    <p class="sr-only">{{ fullText }}</p>

    <!-- star field -->
    <div class="stars" aria-hidden="true">
      <span
        v-for="(s, i) in stars"
        :key="i"
        class="star"
        :class="{ bright: s.bright }"
        :style="{
          left: s.left + '%',
          top: s.top + '%',
          width: s.size + 'px',
          height: s.size + 'px',
          '--o': s.o,
          animationDuration: s.dur + 's',
          animationDelay: s.delay + 's',
        }"
      ></span>
    </div>

    <div ref="pin" class="pin">
      <!-- soft green glow behind the text -->
      <div class="space-glow" aria-hidden="true"></div>

      <!-- thin orbit rings around the text -->
      <svg
        v-if="size.w"
        class="orbit"
        :viewBox="`0 0 ${size.w} ${size.h}`"
        aria-hidden="true"
      >
        <g :transform="`rotate(${ORBIT.tilt} ${geo.cx} ${geo.cy})`">
          <ellipse
            v-for="r in rings"
            :key="r.cls"
            :class="r.cls"
            :cx="geo.cx"
            :cy="geo.cy"
            :rx="r.rx"
            :ry="r.ry"
          />
        </g>
      </svg>

      <!-- small rocket drawn in code, circling on the ring -->
      <span ref="rocket" class="rocket" aria-hidden="true">
        <svg viewBox="0 0 80 40" width="100%" height="100%">
          <defs>
            <linearGradient id="rocket-body" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stop-color="#f4f6f5" />
              <stop offset="1" stop-color="#b9c4c0" />
            </linearGradient>
            <linearGradient id="rocket-flame" x1="1" y1="0" x2="0" y2="0">
              <stop offset="0" stop-color="#ffd9a0" />
              <stop offset="1" stop-color="#ff9a4a" stop-opacity="0" />
            </linearGradient>
          </defs>
          <!-- flame -->
          <path d="M16 20 C10 14 5 16 0 20 C5 24 10 26 16 20 Z" fill="url(#rocket-flame)" />
          <!-- fins -->
          <path d="M26 11 L15 2 L36 9 Z" fill="#9aa8a3" />
          <path d="M26 29 L15 38 L36 31 Z" fill="#9aa8a3" />
          <!-- body -->
          <path
            d="M16 12 C32 7 50 10 66 20 C50 30 32 33 16 28 C11 24 11 16 16 12 Z"
            fill="url(#rocket-body)"
          />
          <!-- window -->
          <circle cx="46" cy="20" r="4.3" fill="#18302a" />
          <circle cx="46" cy="20" r="4.3" fill="none" stroke="rgba(255,255,255,0.65)" stroke-width="1" />
        </svg>
      </span>

      <div class="typewriter" aria-hidden="true">
        <!-- invisible full text reserves the final height, so nothing jumps -->
        <p class="ghost">
          <span v-for="(s, i) in c.segments" :key="i" :class="s.cls">{{ s.text }}</span>
        </p>

        <!-- visible typed text sits on top -->
        <p class="live">
          <span v-for="(s, i) in liveSegments" :key="i" :class="s.cls">{{ s.text }}</span><span class="caret" :class="{ finished }"></span>
        </p>
      </div>
    </div>
  </section>
</template>