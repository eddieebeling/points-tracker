# AGENTS.md

Points tracker: Nuxt 3 + Vue 3, JavaScript only (no TypeScript), deployed to Netlify with Netlify Blobs storage.

## Conventions (shared with the eddieebeling.com repo)

- Vue SFC order: `<template>`, `<script setup>`, then optional unscoped `<style lang="scss">`.
- BEM class names; reusable components own their styles in their SFC. Page/section styles live in `assets/css/main.scss`.
- Use `--ee-theme-*` semantic custom properties and the `size($value)` helper (`size(2)` = `1rem`) from `assets/css/_functions.scss`.
- Theme values live in `tokens/dark.json` and `tokens/light.json`; run `npm run tokens` after changes. Never edit `assets/css/_tokens-*.scss` directly.
- `tokens/`, `build.js`, `_functions.scss`, `Button.vue`, `TextLink.vue`, `NavLink.vue` are copies from `../eddieebeling`. Keep them in sync; additions here (Button `secondary` variant, `FormField.vue`) are candidates to upstream.

## Data

- Shared logic (presets, value math) lives in `shared/programs.js`; import it as `#shared/programs.js`.
- All stored data is keyed by user id (`users:<id>:portfolio`) so accounts can be added without a migration.
- Never commit `.env` or `.data/`.

## Validation

1. `npm run build`
2. `npm run dev`, sign in, add/edit/delete a program, check light and dark themes and a ~390px width for overflow.
