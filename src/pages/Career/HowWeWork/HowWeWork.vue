<script setup>
import { howWeWorkContent, useHowWeWork } from './HowWeWork.js'
import './HowWeWork.css'

defineProps({
  content: { type: Object, default: () => howWeWorkContent },
})

const { active, select } = useHowWeWork()
</script>

<template>
  <section class="how" id="how-we-work" aria-labelledby="how-title">
    <header class="how-head">
      <h2 id="how-title" class="how-title">{{ content.title }}</h2>
      <p class="how-intro">{{ content.intro }}</p>
    </header>

    <div class="how-body">
      <!-- Preview (decorative; the text on the right says the same thing) -->
      <div class="how-stage" aria-hidden="true">
        <div class="how-win">
          <!-- window chrome -->
          <div class="how-chrome">
            <i class="how-dot how-dot--r"></i><i class="how-dot how-dot--y"></i><i class="how-dot how-dot--g"></i>
            <span class="how-url"></span>
            <svg viewBox="0 0 16 16" width="14" height="14" fill="none">
              <path d="M8 3v10M3 8h10" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" />
            </svg>
            <svg viewBox="0 0 16 16" width="14" height="14" fill="none">
              <path d="M4 11h8l-1-1.5V7a3 3 0 0 0-6 0v2.5L4 11Zm2.5 2a1.5 1.5 0 0 0 3 0"
                    stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </div>

          <div class="how-screens">
            <!-- 1 · Keep it simple: one thing done well, the rest parked -->
            <div class="how-screen" :class="{ 'is-on': active === 0 }">
              <div class="how-tile how-bar"><strong>This week</strong><span>1 focus</span></div>
              <div class="how-tile how-tile--dark">
                <p class="how-label how-label--light">Everyone is on</p>
                <p class="how-focus-title">Make onboarding feel effortless</p>
                <div class="how-focus-foot">
                  <div class="how-avatars">
                    <i class="how-av" style="background:#f4b183">A</i>
                    <i class="how-av" style="background:#c9b6f5">M</i>
                    <i class="how-av" style="background:#bfe3c8">S</i>
                    <i class="how-av" style="background:#f5d98a">R</i>
                  </div>
                  <span class="how-tile-sub how-tile-sub--light">Until it is right</span>
                </div>
              </div>
              <div class="how-tile">
                <p class="how-label">Parked for later · 9</p>
                <ul class="how-parked">
                  <li><span>Referral program</span><em>Later</em></li>
                  <li><span>New icon set</span><em>Later</em></li>
                  <li><span>Dark mode ideas</span><em>Later</em></li>
                </ul>
              </div>
            </div>

            <!-- 2 · Care about the details: the small things, checked -->
            <div class="how-screen" :class="{ 'is-on': active === 1 }">
              <div class="how-tile how-bar"><strong>Design review</strong><span>Before we ship</span></div>
              <div class="how-select">
                <span class="how-tag">radius 14 · tap area 44</span>
                <i class="how-h how-h--tl"></i><i class="how-h how-h--tr"></i>
                <i class="how-h how-h--bl"></i><i class="how-h how-h--br"></i>
                <div class="how-tile how-demo"><span class="how-btn how-btn--dark how-btn--sm">Save changes</span></div>
              </div>
              <div class="how-tile">
                <ul class="how-checks">
                  <li><i class="how-tick"></i>Tap targets are easy to hit</li>
                  <li><i class="how-tick"></i>Motion feels instant, 220 ms</li>
                  <li><i class="how-tick"></i>A soft haptic on save</li>
                  <li><i class="how-tick"></i>The empty state reads kindly</li>
                </ul>
              </div>
            </div>

            <!-- 3 · Say it plainly: jargon rewritten in plain words -->
            <div class="how-screen" :class="{ 'is-on': active === 2 }">
              <div class="how-tile how-bar"><strong>Release notes</strong><span>Written for people</span></div>
              <div class="how-tile">
                <span class="how-pill">Before</span>
                <p class="how-before">We are leveraging synergies to optimise your onboarding journey.</p>
              </div>
              <div class="how-tile how-tile--ok">
                <span class="how-pill how-pill--ok">After</span>
                <p class="how-plain-head">Setting up your account is faster. It now takes two steps.</p>
              </div>
            </div>
          </div>
        </div>

        <!-- floating confirmation, one per principle -->
        <div
          v-for="(item, i) in content.items"
          :key="item.title"
          class="how-chip"
          :class="{ 'is-on': active === i }"
        >
          <span class="how-chip-icon">
            <svg viewBox="0 0 16 16" width="14" height="14" fill="none">
              <path d="m3.5 8.5 3 3 6-7" stroke="currentColor" stroke-width="1.8"
                    stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </span>
          <span>
            <strong>{{ item.chip.title }}</strong>
            <small>{{ item.chip.sub }}</small>
          </span>
        </div>
      </div>

      <!-- Principles -->
      <ul class="how-list">
        <li v-for="(item, i) in content.items" :key="item.title">
          <button
            type="button"
            class="how-item"
            :class="{ 'is-active': active === i }"
            :aria-pressed="active === i"
            @mouseenter="select(i)"
            @focus="select(i)"
            @click="select(i)"
          >
            <span class="how-item-title">{{ item.title }}</span>
            <span class="how-item-text">{{ item.text }}</span>
          </button>
        </li>
      </ul>
    </div>
  </section>
</template>