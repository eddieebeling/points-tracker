<template>
  <fieldset class="source-picker" :aria-busy="busy ? 'true' : undefined">
    <legend class="source-picker__legend">Value my points using</legend>
    <div class="source-picker__options">
      <label v-for="(source, key) in VALUATION_SOURCES" :key="key" class="source-picker__option" :class="{ 'source-picker__option--selected': modelValue === key }">
        <input class="source-picker__input" type="radio" name="valuation-source" :value="key" :checked="modelValue === key" @change="$emit('update:modelValue', key)">
        <span class="source-picker__name">{{ source.name }}</span>
        <span class="source-picker__summary">{{ source.summary }}</span>
        <span v-if="source.live" class="source-picker__meta">{{ liveUpdated(key) ? `Updated ${format.date(liveUpdated(key))}` : source.label }}</span>
        <span v-else-if="source.url" class="source-picker__meta">{{ source.label }}, updated {{ format.date(source.published) }}</span>
      </label>
    </div>
    <p v-if="VALUATION_SOURCES[modelValue]?.url" class="source-picker__link">
      <TextLink :href="VALUATION_SOURCES[modelValue].url" :icon="ICONS.external" external>See {{ VALUATION_SOURCES[modelValue].name }}'s valuations</TextLink>
    </p>
    <p v-if="VALUATION_SOURCES[modelValue]?.attribution" class="source-picker__attribution">{{ VALUATION_SOURCES[modelValue].attribution }}</p>
  </fieldset>
</template>

<script setup>
import { VALUATION_SOURCES } from "#shared/programs.js";

const props = defineProps({
  modelValue: {
    type: String,
    required: true,
  },
  // Saving in progress. The fieldset is not disabled, so keyboard focus stays on the selected option.
  busy: {
    type: Boolean,
    default: false,
  },
  // Live valuations from the portfolio response, keyed by source.
  valuations: {
    type: Object,
    default: () => ({}),
  },
});

const liveUpdated = (key) => props.valuations[key]?.generatedAt;

defineEmits(["update:modelValue"]);

const format = useFormat();
</script>

<style lang="scss">
@use "~/assets/css/functions" as *;

.source-picker {
  margin: size(0);
  padding: size(0);
  border: 0;

  &__legend { margin-bottom: size(2); padding: size(0); color: var(--ee-theme-text-label); font-size: var(--ee-theme-font-size-label); letter-spacing: .14em; text-transform: uppercase; }
  &__options { display: grid; grid-template-columns: repeat(2, 1fr); gap: size(2); }

  &__option {
    position: relative;
    display: flex;
    flex-direction: column;
    gap: size(1);
    padding: size(2.5);
    border: 1px solid var(--ee-theme-border-subtle);
    cursor: pointer;
    transition: border-color .2s ease;

    &:hover { border-color: var(--ee-theme-border-link); }
    &:has(:focus-visible) { outline: 2px solid var(--ee-theme-contrast); outline-offset: 3px; }

    &--selected { border-color: var(--ee-theme-contrast); background: var(--ee-theme-surface-raised); }
  }

  &__input { position: absolute; opacity: 0; pointer-events: none; }
  &__name { font-size: var(--ee-theme-font-size-body); }
  &__option--selected &__name::before { content: "● "; color: var(--ee-theme-contrast); }
  &__summary { color: var(--ee-theme-text-secondary); font-size: var(--ee-theme-font-size-meta); line-height: 1.6; }
  &__meta { margin-top: auto; padding-top: size(1); color: var(--ee-theme-text-note); font-size: var(--ee-theme-font-size-label); letter-spacing: .08em; text-transform: uppercase; }
  &__link { margin: size(2.5) size(0) size(0); }
  &__attribution { margin: size(1.5) size(0) size(0); color: var(--ee-theme-text-note); font-size: var(--ee-theme-font-size-meta); }

  &[aria-busy="true"] &__option { cursor: progress; }

  @media (max-width: 800px) {
    &__options { grid-template-columns: 1fr; }
  }
}
</style>
