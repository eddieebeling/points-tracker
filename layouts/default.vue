<template>
  <div class="app-shell">
    <a class="app-shell__skip" href="#main">Skip to content</a>
    <AppHeader signed-in />
    <main id="main" class="app-shell__main shell">
      <p v-if="error" class="app-shell__error" role="alert">{{ error }}</p>
      <slot />
    </main>
    <AppNav class="app-shell__tabs" />
    <InstallDialog />
  </div>
</template>

<script setup>
const { error, ensureLoaded } = usePortfolio();
const route = useRoute();

onMounted(() => ensureLoaded().catch(() => {}));

// After each client-side navigation, move focus to the new view's heading so screen readers announce it.
watch(() => route.fullPath, async () => {
  await nextTick();
  setTimeout(() => document.querySelector("#main h1")?.focus({ preventScroll: true }), 260);
});
</script>
