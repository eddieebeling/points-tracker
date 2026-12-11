<template>
  <ul class="reward-list">
    <li v-for="reward in rewards" :key="reward.id" class="reward-list__item" :class="{ 'reward-list__item--earned': reward.earnedAt }">
      <label class="reward-list__check">
        <input class="reward-list__input" type="checkbox" :checked="Boolean(reward.earnedAt)" :disabled="busyId === reward.id" @change="$emit('toggle', reward, $event.target.checked)">
        <span class="reward-list__box" aria-hidden="true">✓</span>
        <span class="sr-only">{{ reward.earnedAt ? "Earned" : "Mark as earned" }}: {{ reward.title }}</span>
      </label>
      <div class="reward-list__body">
        <p class="reward-list__title">{{ reward.title }}</p>
        <p class="reward-list__meta">
          {{ reward.programName }}<template v-if="reward.requirement"> · {{ reward.requirement }}</template>
        </p>
        <p v-if="reward.earnedAt" class="reward-list__status">Earned {{ format.date(reward.earnedAt) }}</p>
        <p v-else-if="reward.dueDate" class="reward-list__status" :class="{ 'reward-list__status--late': daysLeft(reward) < 0 }">{{ dueLabel(reward) }}</p>
      </div>
      <div v-if="reward.kind === 'certificate'" class="reward-list__amount">
        <span class="reward-list__points">Free night{{ reward.pointCap ? ` · up to ${format.points(reward.pointCap)}` : "" }}</span>
        <span v-if="reward.pointCap" class="reward-list__value">{{ format.money(pointsValue(reward.pointCap, programs, reward.programId, source)) }}</span>
      </div>
      <div v-else class="reward-list__amount">
        <span class="reward-list__points">+{{ format.points(reward.points) }}</span>
        <span class="reward-list__value">{{ format.money(pointsValue(reward.points, programs, reward.programId, source)) }}</span>
      </div>
      <NuxtLink class="reward-list__edit" :to="`/rewards/${reward.id}/edit`">
        <AppIcon name="forward" /><span class="sr-only">Edit {{ reward.title }}</span>
      </NuxtLink>
    </li>
  </ul>
</template>

<script setup>
import { pointsValue } from "#shared/programs.js";

defineProps({
  rewards: {
    type: Array,
    required: true,
  },
  programs: {
    type: Array,
    required: true,
  },
  source: {
    type: String,
    required: true,
  },
  busyId: {
    type: String,
    default: "",
  },
});

defineEmits(["toggle"]);

const format = useFormat();

const daysLeft = (reward) => Math.round((Date.parse(reward.dueDate) - Date.parse(new Date().toISOString().slice(0, 10))) / 86400000);

const dueLabel = (reward) => {
  const days = daysLeft(reward);
  if (days < 0) return `Past due · ${format.date(reward.dueDate)}`;
  if (days === 0) return "Due today";
  return `Due ${format.date(reward.dueDate)} · ${days} day${days === 1 ? "" : "s"} left`;
};
</script>

<style lang="scss">
@use "~/assets/css/functions" as *;

.reward-list {
  margin: size(0);
  padding: size(0);
  list-style: none;

  &__item {
    display: grid;
    grid-template-columns: auto 1fr auto auto;
    align-items: center;
    gap: size(3);
    padding: size(2.5) size(0);
    border-top: 1px solid var(--ee-theme-border-subtle);
  }

  &__check { position: relative; display: inline-flex; cursor: pointer; }
  &__input { position: absolute; inset: 0; margin: 0; opacity: 0; cursor: pointer; }

  &__box {
    display: grid;
    place-items: center;
    width: 28px;
    height: 28px;
    border: 1px solid var(--ee-theme-border-control);
    color: transparent;
    font-size: var(--ee-theme-font-size-supporting);
    font-weight: 700;
    transition: background .2s ease, border-color .2s ease, color .2s ease;
  }

  &__input:hover + &__box { border-color: var(--ee-theme-contrast); }
  &__input:focus-visible + &__box { outline: 2px solid var(--ee-theme-contrast); outline-offset: 3px; }
  &__input:checked + &__box { border-color: var(--ee-theme-contrast-surface); background: var(--ee-theme-contrast-surface); color: var(--ee-theme-contrast-foreground); }
  &__input:disabled + &__box { cursor: progress; opacity: .6; }

  &__body p { margin: size(0); }
  &__title { font-size: var(--ee-theme-font-size-body); }
  &__meta { margin-top: size(.75) !important; color: var(--ee-theme-text-secondary); font-size: var(--ee-theme-font-size-meta); line-height: 1.5; }
  &__status { margin-top: size(.75) !important; color: var(--ee-theme-text-note); font-size: var(--ee-theme-font-size-label); letter-spacing: .08em; text-transform: uppercase; }
  &__status--late { color: var(--ee-theme-contrast); }

  &__amount { display: flex; flex-direction: column; align-items: flex-end; gap: size(.5); font-variant-numeric: tabular-nums; white-space: nowrap; }
  &__points { font-size: var(--ee-theme-font-size-supporting); }
  &__value { color: var(--ee-theme-accent-emphasis); font-family: var(--ee-theme-font-display); font-size: var(--ee-theme-font-size-emphasis); }
  &__edit { display: grid; place-items: center; width: 40px; height: 40px; color: var(--ee-theme-text-secondary); transition: color .2s ease; }
  &__edit:hover { color: var(--ee-theme-contrast); }
  &__edit .app-icon { width: 18px; height: 18px; }

  &__item--earned &__title { color: var(--ee-theme-text-secondary); }

  @media (max-width: 800px) {
    &__item { grid-template-columns: auto 1fr auto; gap: size(1.5) size(2); align-items: start; }
    &__amount { grid-column: 2; grid-row: 2; flex-direction: row; align-items: baseline; gap: size(1.5); }
    &__edit { grid-column: 3; grid-row: 1 / span 2; align-self: center; }
  }
}
</style>
