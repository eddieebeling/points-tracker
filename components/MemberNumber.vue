<template>
  <div class="member-number">
    <span class="member-number__label" :id="labelId">Membership number</span>
    <span class="member-number__value" :aria-labelledby="labelId">
      <template v-if="revealed">{{ value }}</template>
      <template v-else><span aria-hidden="true">••••</span>{{ lastFour }}<span class="sr-only"> (hidden, ending in {{ lastFour }})</span></template>
    </span>
    <span class="member-number__actions">
      <button class="member-number__button" type="button" :aria-pressed="revealed" @click="revealed = !revealed">{{ revealed ? "Hide" : "Show" }}</button>
      <button class="member-number__button" type="button" @click="copy">Copy</button>
    </span>
    <span class="member-number__status" role="status">{{ status }}</span>
  </div>
</template>

<script setup>
// Shows a membership number masked to its last four characters, with Show/Copy.
// It hides again when you leave the page.
const props = defineProps({
  value: {
    type: String,
    required: true,
  },
});

const labelId = useId();
const revealed = ref(false);
const status = ref("");
const lastFour = computed(() => props.value.replace(/\s/g, "").slice(-4));
let timer;

const copy = async () => {
  try {
    await navigator.clipboard.writeText(props.value);
    status.value = "Copied";
  } catch {
    status.value = "Couldn't copy. Show it and copy by hand.";
  }
  clearTimeout(timer);
  timer = setTimeout(() => { status.value = ""; }, 2500);
};

onBeforeUnmount(() => clearTimeout(timer));
</script>

<style lang="scss">
@use "~/assets/css/functions" as *;

.member-number {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: size(1) size(2);
  margin-top: size(3);
  padding: size(2) size(2.5);
  border: 1px solid var(--ee-theme-border-subtle);

  &__label { color: var(--ee-theme-text-secondary); font-size: var(--ee-theme-font-size-label); letter-spacing: .14em; text-transform: uppercase; }
  &__value { font-size: var(--ee-theme-font-size-body); font-variant-numeric: tabular-nums; letter-spacing: .08em; }
  &__actions { display: flex; gap: size(1); margin-left: auto; }

  &__button {
    padding: size(.75) size(1.5);
    border: 1px solid var(--ee-theme-border-subtle);
    background: transparent;
    color: var(--ee-theme-text-secondary);
    font: inherit;
    font-size: var(--ee-theme-font-size-navigation);
    cursor: pointer;
    transition: color .2s ease, border-color .2s ease;

    &:hover, &:focus-visible { color: var(--ee-theme-contrast); border-color: var(--ee-theme-contrast); }
  }

  &__status { width: 100%; color: var(--ee-theme-contrast); font-size: var(--ee-theme-font-size-meta); }
  &__status:empty { display: none; }

  @media (max-width: 800px) {
    &__actions { margin-left: 0; }
  }
}
</style>
