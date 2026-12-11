<template>
  <component
    :is="to ? NuxtLink : href ? 'a' : 'button'"
    :class="['button', `button--${variant}`]"
    :to="to || undefined"
    :href="href || undefined"
    :type="href || to ? undefined : type"
    :disabled="href || to ? undefined : disabled || undefined"
    :aria-disabled="(href || to) && disabled ? 'true' : undefined"
    :tabindex="(href || to) && disabled ? -1 : undefined"
  >
    <slot />
    <span v-if="icon" class="button__icon" aria-hidden="true">{{ icon }}</span>
  </component>
</template>

<script setup>
import { NuxtLink } from "#components";

defineProps({
  // In-app route, rendered as a NuxtLink (an addition to the portfolio's Button).
  to: {
    type: [String, Object],
    default: "",
  },
  href: {
    type: String,
    default: "",
  },
  type: {
    type: String,
    default: "button",
    validator: (value) => ["button", "submit", "reset"].includes(value),
  },
  variant: {
    type: String,
    default: "primary",
    validator: (value) => ["primary", "secondary"].includes(value),
  },
  icon: {
    type: String,
    default: "",
  },
  disabled: {
    type: Boolean,
    default: false,
  },
});
</script>

<style lang="scss">
@use "~/assets/css/functions" as *;

.button {
  display: inline-flex;
  align-items: center;
  gap: size(2.5);
  padding: size(1.875) size(2.25) size(1.875) size(2.5);
  border: 0;
  font: inherit;
  font-size: var(--ee-theme-font-size-action);
  letter-spacing: .08em;
  text-transform: uppercase;
  font-weight: 700;
  cursor: pointer;
  transition: transform .2s ease, background .2s ease, color .2s ease;

  &:hover { transform: translateY(-2px); }
  &__icon { font-size: var(--ee-theme-font-size-symbol); line-height: 0; }

  &--primary {
    background: var(--ee-theme-contrast-surface);
    color: var(--ee-theme-contrast-foreground);

    &:hover { background: var(--ee-theme-contrast-surface-hover); }
  }

  &--secondary {
    padding: size(1) size(1.5);
    border: 1px solid var(--ee-theme-border-subtle);
    background: transparent;
    color: var(--ee-theme-text-secondary);

    &:hover,
    &:focus-visible { border-color: var(--ee-theme-contrast); color: var(--ee-theme-contrast); }
  }

  &:disabled { cursor: not-allowed; opacity: .6; transform: none; }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
}
</style>
