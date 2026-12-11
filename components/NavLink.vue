<template>
  <NuxtLink v-if="href.startsWith('/')" class="nav-link" :to="href"><slot /></NuxtLink>
  <a v-else class="nav-link" :href="href"><slot /></a>
</template>

<script setup>
// Internal paths use NuxtLink for client-side navigation (an addition to the portfolio's NavLink).
defineProps({
  href: {
    type: String,
    required: true,
  },
});
</script>

<style lang="scss">
.nav-link {
  color: var(--ee-theme-text-secondary);
  font-size: var(--ee-theme-font-size-navigation);
  transition: color .2s ease;

  &:hover { color: var(--ee-theme-contrast); }
  &[aria-current="page"] { color: var(--ee-theme-text-primary); }
}
</style>
