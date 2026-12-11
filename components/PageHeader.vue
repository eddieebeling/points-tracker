<template>
  <div class="page-header">
    <NuxtLink v-if="back" class="page-header__back" :to="back.to"><AppIcon name="back" />{{ back.label }}</NuxtLink>
    <div class="page-header__row">
      <div class="page-header__titles">
        <p v-if="eyebrow" class="section-label">{{ eyebrow }}</p>
        <h1 class="page-header__title" tabindex="-1"><slot name="title">{{ title }}</slot></h1>
      </div>
      <div v-if="$slots.actions" class="page-header__actions"><slot name="actions" /></div>
    </div>
    <p v-if="$slots.default" class="page-header__intro"><slot /></p>
  </div>
</template>

<script setup>
defineProps({
  title: {
    type: String,
    default: "",
  },
  eyebrow: {
    type: String,
    default: "",
  },
  back: {
    type: Object,
    default: null,
  },
});
</script>

<style lang="scss">
@use "~/assets/css/functions" as *;

.page-header {
  margin-bottom: size(5);

  &__back { display: inline-flex; align-items: center; gap: size(.5); margin-bottom: size(3); color: var(--ee-theme-text-secondary); font-size: var(--ee-theme-font-size-navigation); transition: color .2s ease; }
  &__back:hover { color: var(--ee-theme-contrast); }
  &__back .app-icon { width: 16px; height: 16px; }
  &__row { display: flex; align-items: end; justify-content: space-between; gap: size(3); }
  &__titles .section-label { margin: size(0); }
  &__title { margin: size(1.5) size(0) size(0); font-size: var(--ee-theme-font-size-display-section); line-height: .98; letter-spacing: -.07em; }
  &__title:focus { outline: none; }
  &__actions { display: flex; flex-wrap: wrap; align-items: center; gap: size(2) size(3.5); }
  &__intro { max-width: size(80); margin: size(2.5) size(0) size(0); color: var(--ee-theme-text-secondary); font-size: var(--ee-theme-font-size-supporting); line-height: 1.75; }

  @media (max-width: 800px) {
    margin-bottom: size(3.5);

    &__row { flex-direction: column; align-items: start; }
    &__title { font-size: clamp(2.25rem, 11vw, 3rem); }
  }
}
</style>
