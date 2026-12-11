<template>
  <component
    :is="to ? NuxtLink : 'a'"
    class="text-link"
    :to="to || undefined"
    :href="to ? undefined : href"
    :target="external ? '_blank' : undefined"
    :rel="external ? 'noreferrer' : undefined"
  >
    <slot /><span v-if="icon" class="text-link__icon" aria-hidden="true">{{ icon }}</span>
  </component>
</template>

<script setup>
import { NuxtLink } from "#components";

defineProps({
  // In-app route, rendered as a NuxtLink (an addition to the portfolio's TextLink).
  to: {
    type: [String, Object],
    default: "",
  },
  href: {
    type: String,
    default: "",
  },
  icon: {
    type: String,
    default: "",
  },
  external: {
    type: Boolean,
    default: false,
  },
});
</script>

<style lang="scss">
@use "~/assets/css/functions" as *;

.text-link {
  color: var(--ee-theme-text-primary);
  border-bottom: 1px solid var(--ee-theme-border-link);
  padding-bottom: size(.75);
  font-size: var(--ee-theme-font-size-action);
  transition: color .2s ease, border-color .2s ease;

  &:hover { color: var(--ee-theme-contrast); }
  &__icon { margin-left: size(.875); font-size: var(--ee-theme-font-size-symbol); }
}
</style>
