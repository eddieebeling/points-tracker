<template>
  <nav class="app-nav" aria-label="Main">
    <NuxtLink v-for="item in items" :key="item.to" class="app-nav__link" :class="{ 'app-nav__link--active': isActive(item) }" :to="item.to" :aria-current="isActive(item) ? 'page' : undefined">
      <AppIcon :name="item.icon" />
      <span class="app-nav__label">{{ item.label }}</span>
    </NuxtLink>
  </nav>
</template>

<script setup>
const route = useRoute();

const items = [
  { to: "/", label: "Overview", icon: "overview" },
  { to: "/programs", label: "Programs", icon: "programs" },
  { to: "/rewards", label: "Rewards", icon: "rewards" },
  { to: "/redemptions", label: "Redeemed", icon: "redemptions" },
  { to: "/review", label: "Review", icon: "review" },
];

// A section stays active on its sub-views, e.g. /programs/123/edit.
const isActive = (item) => (item.to === "/" ? route.path === "/" : route.path.startsWith(item.to));
</script>

<style lang="scss">
@use "~/assets/css/functions" as *;

// Desktop: text links in the header. Mobile: a fixed bottom tab bar.
.app-nav {
  display: flex;
  gap: size(4);

  &__link {
    display: inline-flex;
    align-items: center;
    gap: size(1);
    color: var(--ee-theme-text-secondary);
    font-size: var(--ee-theme-font-size-navigation);
    transition: color .2s ease;

    &:hover { color: var(--ee-theme-contrast); }
    &--active { color: var(--ee-theme-text-primary); }
    .app-icon { display: none; }
  }

  @media (max-width: 800px) {
    position: fixed;
    inset: auto 0 0;
    z-index: 10;
    justify-content: space-around;
    gap: size(0);
    padding: size(1) size(1) calc(#{size(1)} + env(safe-area-inset-bottom));
    border-top: 1px solid var(--ee-theme-border-subtle);
    background: var(--ee-theme-surface-strip);

    &__link {
      flex: 1;
      flex-direction: column;
      gap: size(.5);
      min-height: 52px;
      justify-content: center;
      font-size: var(--ee-theme-font-size-label);
      letter-spacing: .06em;

      .app-icon { display: block; }
    }

    &__link--active { color: var(--ee-theme-contrast); }
  }
}
</style>
