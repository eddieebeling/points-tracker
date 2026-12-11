<template>
  <ul class="redemption-list">
    <li v-for="redemption in sorted" :key="redemption.id" class="redemption-list__item">
      <div class="redemption-list__body">
        <p class="redemption-list__title">{{ redemption.title }}</p>
        <p class="redemption-list__meta">{{ redemption.programName }} · {{ format.date(redemption.date) }} · {{ format.points(redemption.points) }} points</p>
      </div>
      <div class="redemption-list__amount">
        <span class="redemption-list__saved">{{ format.money(redemptionSavings(redemption)) }} saved</span>
        <span class="redemption-list__rate">{{ format.cents(redemptionCentsPerPoint(redemption)) }} per point</span>
      </div>
      <Button v-if="removable" variant="secondary" @click="$emit('remove', redemption)">Delete<span class="sr-only"> {{ redemption.title }}</span></Button>
    </li>
  </ul>
</template>

<script setup>
import { redemptionCentsPerPoint, redemptionSavings } from "#shared/programs.js";

const props = defineProps({
  redemptions: {
    type: Array,
    required: true,
  },
  removable: {
    type: Boolean,
    default: true,
  },
});

defineEmits(["remove"]);

const format = useFormat();
const sorted = computed(() => [...props.redemptions].sort((a, b) => b.date.localeCompare(a.date)));
</script>

<style lang="scss">
@use "~/assets/css/functions" as *;

.redemption-list {
  margin: size(0);
  padding: size(0);
  list-style: none;

  &__item { display: grid; grid-template-columns: 1fr auto auto; align-items: center; gap: size(3); padding: size(2.5) size(0); border-top: 1px solid var(--ee-theme-border-subtle); }
  &__body p { margin: size(0); }
  &__title { font-size: var(--ee-theme-font-size-body); }
  &__meta { margin-top: size(.75) !important; color: var(--ee-theme-text-secondary); font-size: var(--ee-theme-font-size-meta); }
  &__amount { display: flex; flex-direction: column; align-items: flex-end; gap: size(.5); white-space: nowrap; font-variant-numeric: tabular-nums; }
  &__saved { color: var(--ee-theme-accent-emphasis); font-family: var(--ee-theme-font-display); font-size: var(--ee-theme-font-size-emphasis); }
  &__rate { color: var(--ee-theme-text-note); font-size: var(--ee-theme-font-size-label); letter-spacing: .08em; text-transform: uppercase; }

  @media (max-width: 800px) {
    &__item { grid-template-columns: 1fr; gap: size(1.5); }
    &__amount { align-items: flex-start; }
    .button { justify-self: start; }
  }
}
</style>
