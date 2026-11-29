export const careerHeroContent = {
  title: 'Build apps people use every day',
  subtitle: 'We are always glad to meet people who care about the little details that make something simple.',
  cta: { label: 'View open roles', targetId: 'open-roles' },
}

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Smooth-scrolls to the element with the given id (falls back to the normal #hash jump). */
export function useCareerHero() {
  const scrollToRoles = (e, id) => {
    const el = document.getElementById(id)
    if (!el) return
    e.preventDefault()
    el.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'start' })
  }
  return { scrollToRoles }
}