<template>
  <label class="form-field">
    <span class="form-field__label">{{ label }}</span>
    <slot />
    <span v-if="hint" class="form-field__hint">{{ hint }}</span>
  </label>
</template>

<script setup>
defineProps({
  label: {
    type: String,
    required: true,
  },
  hint: {
    type: String,
    default: "",
  },
});
</script>

<style lang="scss">
@use "~/assets/css/functions" as *;

// Generalized from the portfolio's .contact-form label and control styles.
.form-field {
  display: flex;
  flex-direction: column;
  gap: size(1.125);

  &__label { color: var(--ee-theme-text-label); font-size: var(--ee-theme-font-size-label); letter-spacing: .14em; text-transform: uppercase; }
  &__hint { color: var(--ee-theme-text-note); font-size: var(--ee-theme-font-size-label); line-height: 1.5; }

  &__control {
    width: 100%;
    border: 0;
    border-bottom: 1px solid var(--ee-theme-border-control);
    border-radius: 0;
    outline: none;
    background: transparent;
    color: var(--ee-theme-text-primary);
    padding: size(1) size(0) size(1.5);
    font: inherit;
    font-size: var(--ee-theme-font-size-supporting);
    transition: border-color .2s ease;

    &::placeholder { color: var(--ee-theme-text-placeholder); }
    &:focus { border-color: var(--ee-theme-contrast); }
  }

  select.form-field__control { appearance: none; background-image: linear-gradient(45deg, transparent 50%, var(--ee-theme-accent-emphasis) 50%), linear-gradient(135deg, var(--ee-theme-accent-emphasis) 50%, transparent 50%); background-position: calc(100% - 8px) 13px, calc(100% - 3px) 13px; background-size: 5px 5px, 5px 5px; background-repeat: no-repeat; }
  select.form-field__control option { background: var(--ee-theme-surface-raised); color: var(--ee-theme-text-primary); }
  textarea.form-field__control { resize: vertical; min-height: 72px; }
}
</style>
