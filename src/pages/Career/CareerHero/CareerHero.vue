<script setup>
import { careerHeroContent, useCareerHero } from './CareerHero.js'
import './CareerHero.css'

defineProps({
  content: { type: Object, default: () => careerHeroContent },
})

const { scrollToRoles } = useCareerHero()
</script>

<template>
  <section class="career-hero" aria-labelledby="career-hero-title">
    <div class="career-hero-glow" aria-hidden="true"></div>
    <div class="career-hero-grid" aria-hidden="true"></div>

    <div class="career-hero-inner">

      <h1 id="career-hero-title" class="career-hero-title">{{ content.title }}</h1>

      <p class="career-hero-subtitle">{{ content.subtitle }}</p>

      <a
        class="career-hero-cta"
        :href="`#${content.cta.targetId}`"
        @click="scrollToRoles($event, content.cta.targetId)"
      >
        <span>{{ content.cta.label }}</span>
        
      </a>
    </div>
  </section>
</template>