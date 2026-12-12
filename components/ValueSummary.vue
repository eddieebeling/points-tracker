<template>
  <section class="value-summary" aria-labelledby="value-summary-title">
    <p class="eyebrow"><span class="eyebrow__dot" aria-hidden="true"></span>Estimated portfolio value · {{ sourceName }}</p>
    <h1 id="value-summary-title" class="value-summary__total" tabindex="-1">{{ format.money(total) }}</h1>
    <dl class="value-summary__stats">
      <div class="value-summary__stat">
        <dt>Programs</dt>
        <dd>{{ programs.length }}</dd>
      </div>
      <div class="value-summary__stat">
        <dt>Total points</dt>
        <dd>{{ format.points(totalPoints) }}</dd>
      </div>
      <div v-if="nights.count" class="value-summary__stat">
        <dt>Free nights</dt>
        <dd>{{ format.money(nights.value) }} <span class="value-summary__note">({{ nights.count }})</span></dd>
      </div>
      <div v-if="pending.count" class="value-summary__stat">
        <dt>Rewards in progress</dt>
        <dd>{{ format.money(pending.value) }} <span class="value-summary__note">({{ pending.count }})</span></dd>
      </div>
      <div v-if="change" class="value-summary__stat">
        <dt>Since {{ format.date(change.since) }}</dt>
        <dd :class="{ 'value-summary__up': change.amount > 0 }">{{ change.amount >= 0 ? "+" : "−" }}{{ format.money(Math.abs(change.amount)) }}</dd>
      </div>
    </dl>
    <p v-if="attribution" class="value-summary__attribution">
      {{ attribution }} <a :href="VALUATION_SOURCES[source].url" target="_blank" rel="noreferrer">See AwardWallet's values</a>
    </p>
  </section>
</template>

<script setup>
import { VALUATION_SOURCES, certificateStatus, certificatesValue, pointsValue, totalValue } from "#shared/programs.js";

const props = defineProps({
  programs: {
    type: Array,
    required: true,
  },
  rewards: {
    type: Array,
    default: () => [],
  },
  certificates: {
    type: Array,
    default: () => [],
  },
  history: {
    type: Array,
    default: () => [],
  },
  source: {
    type: String,
    required: true,
  },
});

const format = useFormat();
const nights = computed(() => {
  const available = props.certificates.filter((item) => certificateStatus(item) === "available");
  return { count: available.length, value: certificatesValue(available, props.programs, props.source) };
});
const total = computed(() => totalValue(props.programs, props.source) + nights.value.value);
// AwardWallet's terms ask for this line and a link wherever its values are used.
const attribution = computed(() => VALUATION_SOURCES[props.source]?.attribution || "");
const sourceName = computed(() => (props.source === "custom" ? "your values" : VALUATION_SOURCES[props.source].name));
const pending = computed(() => {
  const open = props.rewards.filter((reward) => !reward.earnedAt);
  const rewardPoints = (reward) => (reward.kind === "certificate" ? reward.pointCap || 0 : reward.points);
  return { count: open.length, value: open.reduce((sum, reward) => sum + pointsValue(rewardPoints(reward), props.programs, reward.programId, props.source), 0) };
});
const totalPoints = computed(() => props.programs.reduce((sum, program) => sum + program.balance, 0));

// Compare today's value with the most recent earlier snapshot taken with the same source.
const change = computed(() => {
  const today = new Date().toISOString().slice(0, 10);
  const previous = props.history.filter((entry) => entry.date < today && entry.source === props.source).at(-1);
  // Round to cents so a sub-cent difference shows as +$0.00, not −$0.00.
  return previous ? { since: previous.date, amount: Math.round((total.value - previous.totalValue) * 100) / 100 } : null;
});
</script>

<style lang="scss">
@use "~/assets/css/functions" as *;

.value-summary {
  &__total { margin-bottom: size(5); }
  &__stats { display: flex; flex-wrap: wrap; gap: size(3) size(7); margin: size(0); }
  &__stat { display: flex; flex-direction: column; gap: size(1); padding-left: size(2); border-left: 1px solid var(--ee-theme-accent); }
  &__stat dt { color: var(--ee-theme-text-secondary); font-size: var(--ee-theme-font-size-label); letter-spacing: .14em; text-transform: uppercase; }
  &__stat dd { margin: size(0); font-size: var(--ee-theme-font-size-emphasis); }
  &__up { color: var(--ee-theme-contrast); }
  &__attribution { margin: size(4) size(0) size(0); color: var(--ee-theme-text-note); font-size: var(--ee-theme-font-size-meta); }
  &__attribution a { color: var(--ee-theme-text-secondary); text-decoration: underline; text-underline-offset: 3px; }
  &__note { color: var(--ee-theme-text-secondary); font-size: var(--ee-theme-font-size-supporting); }
}
</style>
