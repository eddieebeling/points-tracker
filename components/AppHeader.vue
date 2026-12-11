<template>
  <nav class="app-header shell" aria-label="Main">
    <NuxtLink class="app-header__wordmark" to="/"><span class="app-header__mark" aria-hidden="true">EE</span><span>POINTS</span></NuxtLink>
    <div v-if="signedIn" class="app-header__links">
      <NavLink href="/">Dashboard</NavLink>
      <NavLink href="/review">Year in review</NavLink>
    </div>
    <div class="app-header__actions">
      <button class="app-header__toggle" type="button" :aria-pressed="theme === 'light'" @click="toggleTheme">
        <span class="app-header__icon" aria-hidden="true">{{ theme === "dark" ? "☀" : "☾" }}</span>
        <span>{{ theme === "dark" ? "Light" : "Dark" }}<span class="sr-only"> theme</span></span>
      </button>
      <button v-if="signedIn" class="app-header__toggle" type="button" @click="signOut">Sign out</button>
    </div>
  </nav>
</template>

<script setup>
defineProps({
  signedIn: {
    type: Boolean,
    default: false,
  },
});

const { theme, toggleTheme } = useTheme();

const signOut = async () => {
  await $fetch("/api/session", { method: "DELETE" });
  await navigateTo("/login");
};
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
  &__mark { display: grid; place-items: center; width: 32px; height: 32px; border: 1px solid var(--ee-theme-accent-emphasis); border-radius: 50%; color: var(--ee-theme-accent-emphasis); font-family: var(--ee-theme-font-display); font-size: var(--ee-theme-font-size-brand); letter-spacing: -.08em; }
  &__links { display: flex; gap: size(4.25); margin-left: auto; }
  &__actions { display: flex; align-items: center; gap: size(1.5); margin-left: auto; }
  &__links + &__actions { margin-left: size(4); }
  &__icon { font-size: var(--ee-theme-font-size-symbol); line-height: 0; }

  &__toggle {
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

    &:hover, &:focus-visible { color: var(--ee-theme-contrast); border-color: var(--ee-theme-contrast); }
  }

  @media (max-width: 800px) {
    height: auto;
    min-height: 76px;
    flex-wrap: wrap;
    gap: size(2) size(3);
    padding: size(2) size(0);

    &__links { order: 3; width: 100%; margin-left: 0; gap: size(3); }
    &__links + &__actions { margin-left: auto; }
  }
}
</style>
