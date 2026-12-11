<template>
  <div>
    <AppHeader signed-in />
    <main class="review shell">
      <p v-if="!portfolio && !error">Loading your year…</p>

      <template v-if="review">
        <p class="eyebrow"><span class="eyebrow__dot" aria-hidden="true"></span>Year in review</p>
        <h1>{{ year }} in <em>points</em></h1>

        <nav v-if="years.length > 1" class="review__years" aria-label="Choose a year">
          <NavLink v-for="item in years" :key="item" :href="`/review/${item}`">{{ item }}</NavLink>
        </nav>

        <p v-if="hasActivity" class="review__headline">
          You earned <strong>{{ format.points(review.pointsEarned) }} points</strong> worth about <strong>{{ format.wholeMoney(review.valueEarned) }}</strong><template v-if="review.redemptions.length">, and saved <strong>{{ format.wholeMoney(review.cashSaved) }}</strong> by booking travel with points</template>.
        </p>
        <p v-else class="review__headline">Nothing logged for {{ year }} yet. Check off rewards and log redemptions on your <NuxtLink class="review__inline-link" to="/">dashboard</NuxtLink>, and your year will add up here.</p>

        <dl v-if="hasActivity" class="review__stats">
          <div class="review__stat">
            <dt>Points earned</dt>
            <dd>{{ format.points(review.pointsEarned) }}</dd>
            <span class="review__stat-note">{{ review.rewardsEarned }} reward{{ review.rewardsEarned === 1 ? "" : "s" }}</span>
          </div>
          <div class="review__stat">
            <dt>Value earned</dt>
            <dd>{{ format.money(review.valueEarned) }}</dd>
            <span class="review__stat-note">at {{ sourceName }} values</span>
          </div>
          <div class="review__stat">
            <dt>Saved on travel</dt>
            <dd>{{ format.money(review.cashSaved) }}</dd>
            <span class="review__stat-note">{{ review.redemptions.length }} redemption{{ review.redemptions.length === 1 ? "" : "s" }}</span>
          </div>
          <div class="review__stat">
            <dt>Value per point redeemed</dt>
            <dd>{{ review.pointsRedeemed ? format.cents(review.averageCentsPerPoint) : "—" }}</dd>
            <span class="review__stat-note">{{ format.points(review.pointsRedeemed) }} points used</span>
          </div>
        </dl>

        <section v-if="review.programs.length" class="review__section" aria-labelledby="by-program-title">
          <p class="section-label">Where it came from</p>
          <h2 id="by-program-title">Earned by <em>program</em></h2>
          <ul class="review__bars">
            <li v-for="entry in review.programs" :key="entry.programId" class="review__bar-row">
              <span class="review__bar-label">{{ entry.name }}</span>
              <span class="review__bar-track" aria-hidden="true"><span class="review__bar" :style="{ width: `${barWidth(entry)}%` }"></span></span>
              <span class="review__bar-value">{{ format.points(entry.points) }} pts · {{ format.money(entry.value) }}</span>
            </li>
          </ul>
        </section>

        <section v-if="review.bestRedemption" class="review__section review__best" aria-labelledby="best-title">
          <p class="section-label">Best redemption</p>
          <h2 id="best-title">{{ review.bestRedemption.title }}</h2>
          <p class="review__best-detail">
            {{ format.points(review.bestRedemption.points) }} {{ review.bestRedemption.programName }} points for a {{ format.money(review.bestRedemption.cashPrice) }} booking:
            <strong>{{ format.cents(redemptionCentsPerPoint(review.bestRedemption)) }} per point</strong>.
          </p>
        </section>

        <section v-if="earned.length" class="review__section" aria-labelledby="earned-title">
          <p class="section-label">Checked off</p>
          <h2 id="earned-title">Rewards <em>earned</em></h2>
          <ul class="review__list">
            <li v-for="reward in earned" :key="reward.id" class="review__list-item">
              <span>
                <span class="review__list-title">{{ reward.title }}</span>
                <span class="review__list-meta">{{ reward.programName }} · {{ format.date(reward.earnedAt) }}</span>
              </span>
              <span class="review__list-value">+{{ format.points(reward.points) }}</span>
            </li>
          </ul>
        </section>

        <section v-if="review.redemptions.length" class="review__section" aria-labelledby="redeemed-title">
          <p class="section-label">Booked with points</p>
          <h2 id="redeemed-title">Travel <em>redeemed</em></h2>
          <RedemptionList :redemptions="review.redemptions" :removable="false" />
        </section>
      </template>

      <p v-if="error" class="dashboard__error" role="alert">{{ error }}</p>
    </main>
  </div>
</template>

<script setup>
import { VALUATION_SOURCES, redemptionCentsPerPoint, reviewYears, yearInReview } from "#shared/programs.js";

const route = useRoute();
const year = computed(() => Number(route.params.year));

if (!Number.isInteger(year.value) || year.value < 2000 || year.value > 2100) {
  await navigateTo("/review", { replace: true });
}

useHead(() => ({ title: `${year.value} in review · Points` }));

const { portfolio, error, load } = usePortfolio();
const format = useFormat();

onMounted(load);

const source = computed(() => portfolio.value?.settings?.valuationSource || "tpg");
const sourceName = computed(() => (source.value === "custom" ? "your" : VALUATION_SOURCES[source.value].name));
const review = computed(() => (portfolio.value ? yearInReview(portfolio.value, year.value, source.value) : null));
const years = computed(() => (portfolio.value ? reviewYears(portfolio.value) : []));
const hasActivity = computed(() => review.value && (review.value.rewardsEarned || review.value.redemptions.length));
const earned = computed(() => (portfolio.value?.rewards || []).filter((reward) => reward.earnedAt?.startsWith(String(year.value))).sort((a, b) => b.earnedAt.localeCompare(a.earnedAt)));

const barWidth = (entry) => {
  const max = Math.max(...review.value.programs.map((item) => item.value), 0);
  return max ? Math.max(2, (entry.value / max) * 100) : 0;
};
</script>

<style lang="scss">
@use "~/assets/css/functions" as *;

.review {
  padding: size(8) size(0) size(12);

  &__years { display: flex; flex-wrap: wrap; gap: size(3); margin-bottom: size(4); }
  &__headline { max-width: size(90); margin-bottom: size(6); color: var(--ee-theme-text-secondary); font-size: var(--ee-theme-font-size-emphasis); line-height: 1.7; }
  &__headline strong { color: var(--ee-theme-text-primary); font-weight: 400; }
  &__inline-link { color: var(--ee-theme-text-primary); border-bottom: 1px solid var(--ee-theme-border-link); }
  &__inline-link:hover { color: var(--ee-theme-contrast); }

  &__stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: size(2); margin: size(0); }
  &__stat { display: flex; flex-direction: column; gap: size(1); padding: size(3); border: 1px solid var(--ee-theme-border-subtle); background: var(--ee-theme-surface-raised); }
  &__stat dt { color: var(--ee-theme-text-secondary); font-size: var(--ee-theme-font-size-label); letter-spacing: .14em; text-transform: uppercase; }
  &__stat dd { margin: size(0); color: var(--ee-theme-accent-emphasis); font-family: var(--ee-theme-font-display); font-size: var(--ee-theme-font-size-display-section); line-height: 1; letter-spacing: -.04em; }
  &__stat-note { margin-top: auto; color: var(--ee-theme-text-note); font-size: var(--ee-theme-font-size-meta); }

  &__section { margin-top: size(10); }
  &__section h2 { margin: size(1.5) size(0) size(4); }

  &__bars { margin: size(0); padding: size(0); list-style: none; }
  &__bar-row { display: grid; grid-template-columns: size(30) 1fr auto; align-items: center; gap: size(3); padding: size(1.75) size(0); border-top: 1px solid var(--ee-theme-border-subtle); font-size: var(--ee-theme-font-size-supporting); }
  &__bar-track { height: 10px; background: var(--ee-theme-surface-raised); }
  &__bar { display: block; height: 100%; background: linear-gradient(90deg, var(--ee-theme-accent), var(--ee-theme-accent-emphasis)); }
  &__bar-value { color: var(--ee-theme-text-secondary); font-variant-numeric: tabular-nums; white-space: nowrap; }

  &__best { padding: size(5); border: 1px solid var(--ee-theme-contrast); }
  &__best h2 { font-size: var(--ee-theme-font-size-display-section); }
  &__best-detail { margin: size(0); color: var(--ee-theme-text-secondary); line-height: 1.75; }
  &__best-detail strong { color: var(--ee-theme-contrast); font-weight: 400; }

  &__list { margin: size(0); padding: size(0); list-style: none; }
  &__list-item { display: flex; justify-content: space-between; align-items: center; gap: size(3); padding: size(2) size(0); border-top: 1px solid var(--ee-theme-border-subtle); }
  &__list-title { display: block; font-size: var(--ee-theme-font-size-body); }
  &__list-meta { display: block; margin-top: size(.75); color: var(--ee-theme-text-secondary); font-size: var(--ee-theme-font-size-meta); }
  &__list-value { font-variant-numeric: tabular-nums; white-space: nowrap; }

  @media (max-width: 1000px) {
    &__stats { grid-template-columns: repeat(2, 1fr); }
  }

  @media (max-width: 800px) {
    padding: size(5) size(0) size(8);

    &__stats { grid-template-columns: 1fr; }
    &__section { margin-top: size(7); }
    &__bar-row { grid-template-columns: 1fr auto; }
    &__bar-track { grid-column: 1 / -1; grid-row: 2; }
    &__best { padding: size(3); }
  }
}
</style>
