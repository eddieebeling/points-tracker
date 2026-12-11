<template>
  <dialog ref="dialog" class="install-dialog" aria-labelledby="install-dialog-title" @close="dismissTip">
    <h2 id="install-dialog-title" class="install-dialog__title">Put Points on your home screen</h2>

    <template v-if="mode === 'prompt'">
      <p class="install-dialog__text">Open it like any other app, full screen, without finding the tab.</p>
      <div class="install-dialog__actions">
        <Button :icon="ICONS.arrow" @click="installNow">Install app</Button>
        <button class="install-dialog__dismiss" type="button" @click="close">Not now</button>
      </div>
    </template>
    <template v-else>
      <ol class="install-dialog__steps">
        <li>Tap <span class="install-dialog__key"><AppIcon name="share" />Share</span> in the toolbar. In Safari it may be under the ••• menu.</li>
        <li>Choose <span class="install-dialog__key"><AppIcon name="add-square" />Add to Home Screen</span>, then Add.</li>
      </ol>
      <div class="install-dialog__actions">
        <button class="install-dialog__dismiss" type="button" @click="close">Got it</button>
      </div>
    </template>
  </dialog>
</template>

<script setup>
// A one-time suggestion to install, shown on the Overview when this browser can install (or on
// iPhone/iPad, with steps). Uses the native <dialog>: focus, Escape and the backdrop come for free.
// Closing it any way counts as dismissed; Settings keeps the install option.
const DELAY_MS = 1200;

const dialog = ref(null);
const route = useRoute();
const { mode, install, tipDismissed, dismissTip } = useInstall();

const eligible = computed(() => route.path === "/" && !tipDismissed.value && ["prompt", "ios"].includes(mode.value));

let timer = null;
watch(eligible, (now) => {
  clearTimeout(timer);
  if (now) timer = setTimeout(() => { if (eligible.value && !dialog.value?.open) dialog.value?.showModal(); }, DELAY_MS);
}, { immediate: true });
onBeforeUnmount(() => clearTimeout(timer));

const close = () => dialog.value?.close();

const installNow = async () => {
  close();
  await install();
};
</script>

<style lang="scss">
@use "~/assets/css/functions" as *;

.install-dialog {
  width: min(calc(100vw - #{size(4)}), 440px);
  padding: size(4);
  border: 1px solid var(--ee-theme-border-subtle);
  background: var(--ee-theme-surface-raised);
  color: var(--ee-theme-text-primary);

  &::backdrop { background: rgb(0 0 0 / 60%); }

  &__title { margin: size(0) size(0) size(2); font-size: var(--ee-theme-font-size-emphasis); }
  &__text { margin: size(0) size(0) size(3); color: var(--ee-theme-text-secondary); font-size: var(--ee-theme-font-size-supporting); line-height: 1.6; }
  &__steps { margin: size(0) size(0) size(3); padding-left: size(2.5); color: var(--ee-theme-text-secondary); font-size: var(--ee-theme-font-size-supporting); line-height: 2; }
  &__key { color: var(--ee-theme-text-primary); white-space: nowrap; }
  &__key .app-icon { width: 1em; height: 1em; margin-right: size(.5); vertical-align: -0.125em; }
  &__actions { display: flex; flex-wrap: wrap; align-items: center; gap: size(2) size(3.5); }

  // Styled like the design system's TextLink, as a button.
  &__dismiss {
    padding: size(0) size(0) size(.75);
    border: 0;
    border-bottom: 1px solid var(--ee-theme-border-link);
    background: none;
    color: var(--ee-theme-text-primary);
    font: inherit;
    font-size: var(--ee-theme-font-size-action);
    cursor: pointer;
    transition: color .2s ease;

    &:hover { color: var(--ee-theme-contrast); }
  }
}
</style>
