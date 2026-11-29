<script setup>
import { openRolesContent } from './OpenRoles.js'
import './OpenRoles.css'

defineProps({
  content: { type: Object, default: () => openRolesContent },
})
</script>

<template>
  <section class="roles" id="open-roles" aria-labelledby="roles-title">
    <h2 id="roles-title" class="roles-title">{{ content.title }}</h2>

    <!-- Roles available -->
    <ul v-if="content.roles.length" class="roles-list">
      <li v-for="role in content.roles" :key="role.title">
        <a class="roles-item" :href="role.href">
          <span class="roles-item-title">{{ role.title }}</span>
          <span class="roles-item-meta">{{ role.meta }}</span>
        </a>
      </li>
    </ul>

    <!-- Nothing open -->
    <div v-else class="roles-panel">
      <div class="roles-card">
        <span class="roles-status">
          <i class="roles-dot" aria-hidden="true"></i>{{ content.empty.status }}
        </span>
        <h3 class="roles-heading">{{ content.empty.heading }}</h3>
        <p class="roles-text">
          {{ content.empty.before }}<a class="roles-mail" :href="`mailto:${content.empty.email}`">{{ content.empty.email }}</a>{{ content.empty.after }}
        </p>
      </div>
    </div>
  </section>
</template>