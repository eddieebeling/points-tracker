<template>
  <header class="app-header shell">
    <NuxtLink class="app-header__wordmark" to="/"><span class="app-header__mark" aria-hidden="true">P</span><span>POINTS</span></NuxtLink>
    <AppNav v-if="signedIn" class="app-header__nav" />
    <div class="app-header__actions">
      <NuxtLink v-if="signedIn" class="app-header__button" to="/settings" :aria-current="route.path === '/settings' ? 'page' : undefined">
        <AppIcon name="settings" /><span class="app-header__button-label">Settings</span>
      </NuxtLink>
      <button v-else class="app-header__button" type="button" :aria-pressed="theme === 'light'" @click="toggleTheme">
        <span aria-hidden="true">{{ theme === "dark" ? "☀" : "☾" }}</span>
        <span>{{ theme === "dark" ? "Light" : "Dark" }}<span class="sr-only"> theme</span></span>
      </button>
    </div>
  </header>
</template>

<script setup>
defineProps({
  signedIn: {
    type: Boolean,
    default: false,
  },
});

const route = useRoute();
const { theme, toggleTheme } = useTheme();
</script>

<style lang="scss">
@use "~/assets/css/functions" as *;

// Adapted from the portfolio's .site-header.
.app-header {
  height: 96px;
  display: flex;
  align-items: center;
  gap: size(4);
  border-bottom: 1px solid var(--ee-theme-border-subtle);

  &__wordmark { display: flex; align-items: center; gap: size(1.5); font-size: var(--ee-theme-font-size-brand); letter-spacing: .18em; font-weight: 700; }
  &__mark { display: grid; place-items: center; width: 32px; height: 32px; border: 1px solid var(--ee-theme-accent-emphasis); border-radius: 50%; color: var(--ee-theme-accent-emphasis); font-family: var(--ee-theme-font-display); font-style: italic; font-size: var(--ee-theme-font-size-supporting); font-weight: 400; letter-spacing: 0; }
  &__nav { margin-left: auto; }
  &__actions { display: flex; align-items: center; gap: size(1.5); margin-left: auto; }
  &__nav + &__actions { margin-left: size(4); }

  &__button {
    display: inline-flex;
    align-items: center;
    gap: size(1);
    padding: size(.75) size(1.25);
    border: 1px solid var(--ee-theme-border-subtle);
    background: transparent;
    color: var(--ee-theme-text-secondary);
    font: inherit;
    font-size: var(--ee-theme-font-size-navigation);
    cursor: pointer;
    transition: color .2s ease, border-color .2s ease;

    .app-icon { width: 18px; height: 18px; }
    &:hover, &:focus-visible, &[aria-current="page"] { color: var(--ee-theme-contrast); border-color: var(--ee-theme-contrast); }
  }

  @media (max-width: 800px) {
    height: 64px;
    padding-top: env(safe-area-inset-top);
    box-sizing: content-box;

    &__nav + &__actions { margin-left: auto; }
    &__button-label { display: none; }
    &__button { padding: size(1); border-color: transparent; }
  }
}
</style>
