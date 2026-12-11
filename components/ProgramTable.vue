<template>
  <ul class="program-list">
    <li v-for="program in shown" :key="program.id">
      <NuxtLink class="program-list__row" :to="`/programs/${program.id}`">
        <span class="program-list__program">
          <span class="program-list__name">{{ program.name }}</span>
          <span class="program-list__meta">{{ format.points(program.balance) }} pts · {{ format.cents(valuationFor(program, source).centsPerPoint) }} {{ sourceTag(program) }}</span>
        </span>
        <span class="program-list__value">{{ format.money(programValue(program, source)) }}</span>
        <AppIcon class="program-list__chevron" name="forward" />
      </NuxtLink>
    </li>
  </ul>
</template>

<script setup>
import { VALUATION_SOURCES, programValue, valuationFor } from "#shared/programs.js";

const props = defineProps({
  programs: {
    type: Array,
    required: true,
  },
  source: {
    type: String,
    required: true,
  },
  limit: {
    type: Number,
    default: 0,
  },
});

const format = useFormat();
const sorted = computed(() => [...props.programs].sort((a, b) => programValue(b, props.source) - programValue(a, props.source)));
const shown = computed(() => (props.limit ? sorted.value.slice(0, props.limit) : sorted.value));
const sourceTag = (program) => {
  const used = valuationFor(program, props.source).source;
  return used === "custom" ? "(your value)" : `(${VALUATION_SOURCES[used].name})`;
};
</script>

<style lang="scss">
@use "~/assets/css/functions" as *;

.program-list {
  margin: size(0);
  padding: size(0);
  list-style: none;

  &__row {
    display: grid;
    grid-template-columns: 1fr auto auto;
    align-items: center;
    gap: size(2.5);
    padding: size(2.5) size(0);
    border-top: 1px solid var(--ee-theme-border-subtle);
    transition: background .2s ease;

    &:hover { background: var(--ee-theme-surface-raised); }
    &:hover .program-list__chevron { color: var(--ee-theme-contrast); transform: translateX(2px); }
  }

  &__program { display: flex; flex-direction: column; gap: size(.75); min-width: 0; }
  &__name { font-size: var(--ee-theme-font-size-body); }
  &__meta { color: var(--ee-theme-text-secondary); font-size: var(--ee-theme-font-size-meta); font-variant-numeric: tabular-nums; }
  &__value { color: var(--ee-theme-accent-emphasis); font-family: var(--ee-theme-font-display); font-size: var(--ee-theme-font-size-emphasis); font-variant-numeric: tabular-nums; white-space: nowrap; }
  &__chevron { width: 18px; height: 18px; color: var(--ee-theme-text-secondary); transition: color .2s ease, transform .2s ease; }

  @media (prefers-reduced-motion: reduce) {
    &__chevron { transition: none; }
  }
}
</style>
