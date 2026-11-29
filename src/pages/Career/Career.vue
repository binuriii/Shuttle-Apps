<script setup>
import SiteHeader from '../../components/SiteHeader/SiteHeader.vue'
import OpenRoles from './ OpenRoles/OpenRoles.vue';
import CareerHero from './CareerHero/CareerHero.vue'
import HowWeWork from './HowWeWork/HowWeWork.vue';
</script>

<template>
  <SiteHeader />
  <main>
    <CareerHero />
    <HowWeWork/>
    <OpenRoles/>
    <section id="open-roles"></section>
  </main>
</template>