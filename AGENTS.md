# AGENTS.md

Points tracker: Nuxt 3 + Vue 3, JavaScript only (no TypeScript), deployed to Netlify with Netlify Blobs storage.

## Conventions (shared with the eddieebeling.com repo)

- Vue SFC order: `<template>`, `<script setup>`, then optional unscoped `<style lang="scss">`.
- BEM class names; reusable components own their styles in their SFC. Page/section styles live in `assets/css/main.scss`.
- Use `--ee-theme-*` semantic custom properties and the `size($value)` helper (`size(2)` = `1rem`) from `assets/css/_functions.scss`.
- Theme values live in `tokens/dark.json` and `tokens/light.json`; run `npm run tokens` after changes. Never edit `assets/css/_tokens-*.scss` directly.
- `tokens/`, `build.js`, `_functions.scss`, `Button.vue`, `TextLink.vue`, `NavLink.vue` are copies from `../eddieebeling`. Keep them in sync; additions here (Button `secondary` variant and `to` prop, TextLink trailing-space fix and `to` prop, NavLink NuxtLink support, `FormField.vue`) are candidates to upstream.
- Pass Button/TextLink icons from `ICONS` (`utils/icons.js`); arrows carry U+FE0E so iOS doesn't draw them as emoji, matching the portfolio's `content/portfolio.md`.
- Action rows follow the portfolio's `.hero__actions` pattern: one primary `Button`, then `TextLink`s. Keep the `secondary` Button for Cancel/Delete in forms and lists.

## App structure

- Each view is a route in `pages/`; forms get their own routes rather than in-page sections or anchors. Saves and deletes navigate with `replace` so Back never returns to a stale form.
- `layouts/default.vue` is the signed-in shell (`AppHeader`, `AppNav`); `pages/login.vue` uses the `bare` layout.
- Read and change data through `usePortfolio()` (loaded once, shared); views render once `portfolio` is set.
- App icons in `public/` are rendered from `public/icon.svg`; regenerate the PNGs if the mark changes.

## Data

- Shared logic (presets, value math) lives in `shared/programs.js`; import it as `#shared/programs.js`.
- All stored data is keyed by user id (`users:<id>:portfolio`) so accounts can be added without a migration.
- Live valuations (AwardWallet) are global, not per user: cached under `valuations:awardwallet`, attached to every portfolio response as `valuations`, never stored in a portfolio. Load them with `getAwardWalletValues()` on the server and `setLiveValues()` in the browser before computing values. Keep AwardWallet's attribution line and link wherever its values appear.
- Never commit `.env` or `.data/`.

## Validation

1. `npm run build`
2. `npm run dev`, sign in, add/edit/delete a program, check light and dark themes and a ~390px width for overflow.
