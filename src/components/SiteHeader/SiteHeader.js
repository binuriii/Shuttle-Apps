// SiteHeader.js — content + scroll-spy / mobile menu logic
import { ref, onMounted, onBeforeUnmount, watch, nextTick } from 'vue'
import { useRouter, useRoute } from 'vue-router'

/* ---------- Copy: edit freely ----------
   A nav item is one of:
     { label, id }  -> scrolls to the section with that id on the home page
                       (from other pages it goes to "/#id")
     { label, to }  -> opens another page, e.g. '/career' */
export const siteHeaderContent = {
  brand: {
    label: 'Shuttle Apps',
    href: '#top',
    logo: `${import.meta.env.BASE_URL}assests/Logo.png`,
    logoAlt: 'Shuttle Apps',
    showLabel: true,
  },
  nav: [
    { label: 'About', id: 'about' },
    { label: 'What makes us special', id: 'special' },
    { label: 'Apps', id: 'showcase' },
    { label: 'FAQ', id: 'faq' },
    { label: 'Careers', to: '/career' }, // inner page
  ],
  cta: { label: 'Get in touch', href: '#' },
}

const MOBILE_QUERY = '(max-width: 1100px)'

export function useSiteHeader(getOpts) {
  const router = useRouter()
  const route = useRoute()

  const active = ref(null)     // id of the section currently in view
  const menuOpen = ref(false)  // mobile menu

  let mq = null
  let raf = 0
  const timers = []

  const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

  /* ----- Link target (works with the router base + without JS) ----- */
  const hrefFor = (item) =>
    item.to
      ? router.resolve(item.to).href
      : router.resolve({ path: '/', hash: `#${item.id}` }).href

  /* ----- Is this nav item the current one? ----- */
  const isActive = (item) =>
    item.to ? route.path === item.to : active.value === item.id

  /* ----- Scroll spy (section items only) ----- */
  const update = () => {
    raf = 0
    const mid = window.innerHeight * 0.5
    let best = null
    let bestTop = -Infinity
    getOpts().nav.forEach(({ id }) => {
      if (!id) return
      const el = document.getElementById(id)
      if (!el) return
      const r = el.getBoundingClientRect()
      if (r.top <= mid && r.bottom > mid && r.top > bestTop) {
        best = id
        bestTop = r.top
      }
    })
    active.value = best
  }

  const onScroll = () => { if (!raf) raf = requestAnimationFrame(update) }

  /* ----- Click on a nav item ----- */
  const goTo = (e, item) => {
    menuOpen.value = false

    // page link -> router
    if (item.to) {
      e.preventDefault()
      router.push(item.to)
      return
    }

    // section on this page -> smooth scroll
    const el = document.getElementById(item.id)
    if (el) {
      e.preventDefault()
      el.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'start' })
      active.value = item.id
      return
    }

    // section lives on the home page but we're on another page -> go there
    e.preventDefault()
    router.push({ path: '/', hash: `#${item.id}` })
  }

  /* ----- Logo: top of home page, or back to home from an inner page ----- */
  const goTop = (e) => {
    menuOpen.value = false
    e.preventDefault()
    if (route.path !== '/') {
      router.push('/')
      return
    }
    window.scrollTo({ top: 0, behavior: reduced() ? 'auto' : 'smooth' })
  }

  const toggleMenu = () => { menuOpen.value = !menuOpen.value }
  const closeMenu = () => { menuOpen.value = false }

  const onKey = (e) => { if (e.key === 'Escape') closeMenu() }
  const onMq = (e) => { if (!e.matches) closeMenu() }

  watch(menuOpen, (open) => {
    document.documentElement.style.overflow = open ? 'hidden' : ''
  })

  // new page rendered -> re-check which section is in view
  watch(() => route.fullPath, () => {
    active.value = null
    nextTick(update)
    timers.push(setTimeout(update, 400))
  })

  onMounted(() => {
    update()
    timers.push(setTimeout(update, 400), setTimeout(update, 1500))
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    window.addEventListener('load', onScroll)
    mq = window.matchMedia(MOBILE_QUERY)
    mq.addEventListener('change', onMq)
    window.addEventListener('keydown', onKey)
  })

  onBeforeUnmount(() => {
    cancelAnimationFrame(raf)
    timers.forEach(clearTimeout)
    window.removeEventListener('scroll', onScroll)
    window.removeEventListener('resize', onScroll)
    window.removeEventListener('load', onScroll)
    mq?.removeEventListener('change', onMq)
    window.removeEventListener('keydown', onKey)
    document.documentElement.style.overflow = ''
  })

  return { active, menuOpen, goTo, goTop, toggleMenu, closeMenu, hrefFor, isActive }
}