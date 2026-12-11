<template>
  <section class="install-prompt" aria-labelledby="install-title">
    <h2 id="install-title" class="view__section-title">Install the app</h2>

    <p v-if="mode === 'installed'" class="install-prompt__text">Points is installed on this device.</p>
    <template v-else-if="mode === 'prompt'">
      <p class="install-prompt__text">Open it like any other app, full screen, without finding the tab.</p>
      <div class="install-prompt__actions">
        <Button :icon="ICONS.arrow" @click="install">Install app</Button>
      </div>
    </template>
    <template v-else-if="mode === 'ios'">
      <ol class="install-prompt__steps">
        <li>Tap <span class="install-prompt__key"><AppIcon name="share" />Share</span> in the toolbar. In Safari it may be under the ••• menu.</li>
        <li>Choose <span class="install-prompt__key"><AppIcon name="add-square" />Add to Home Screen</span>, then Add.</li>
      </ol>
    </template>
    <p v-else class="install-prompt__text">To install Points, open it in Chrome or Edge, or in Safari on iPhone or iPad. In Safari on a Mac, choose File, then Add to Dock.</p>
  </section>
</template>

<script setup>
// The install option in Settings; the one-time suggestion is InstallDialog.
const { mode, install } = useInstall();
</script>

<style lang="scss">
@use "~/assets/css/functions" as *;

.install-prompt {
  &__text { margin: size(0) size(0) size(2.5); color: var(--ee-theme-text-secondary); font-size: var(--ee-theme-font-size-supporting); line-height: 1.6; }
  &__steps { margin: size(0) size(0) size(2.5); padding-left: size(2.5); color: var(--ee-theme-text-secondary); font-size: var(--ee-theme-font-size-supporting); line-height: 2; }
  &__key { color: var(--ee-theme-text-primary); white-space: nowrap; }
  &__key .app-icon { width: 1em; height: 1em; margin-right: size(.5); vertical-align: -0.125em; }
  &__actions { display: flex; flex-wrap: wrap; align-items: center; gap: size(2) size(3.5); }
}
</style>
