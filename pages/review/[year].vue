<template>
  <div class="view review">

      <template v-if="review">
        <p class="eyebrow"><span class="eyebrow__dot" aria-hidden="true"></span>Year in review</p>
        <h1 tabindex="-1">{{ year }} in <em>points</em></h1>

        <nav v-if="years.length > 1" class="review__years" aria-label="Choose a year">
          <NavLink v-for="item in years" :key="item" :href="`/review/${item}`">{{ item }}</NavLink>
        </nav>

        <p v-if="hasActivity" class="review__headline">
          You earned <strong>{{ earnedPhrase }}</strong> worth about <strong>{{ format.wholeMoney(review.valueEarned) }}</strong><template v-if="review.cashSaved">, and saved <strong>{{ format.wholeMoney(review.cashSaved) }}</strong> on travel</template>.
        </p>
        <p v-else class="review__headline">Nothing logged for {{ year }} yet. Check off <NuxtLink class="review__inline-link" to="/rewards">rewards</NuxtLink> and log <NuxtLink class="review__inline-link" to="/redemptions">redemptions</NuxtLink>, and your year will add up here.</p>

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
            <span class="review__stat-note">{{ review.redemptions.length }} redemption{{ review.redemptions.length === 1 ? "" : "s" }}<template v-if="review.nightsUsed.length"> · {{ review.nightsUsed.length }} free night{{ review.nightsUsed.length === 1 ? "" : "s" }}</template></span>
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
              <span class="review__bar-value">{{ [entry.points ? `${format.points(entry.points)} pts` : "", entry.nights ? `${entry.nights} free night${entry.nights === 1 ? "" : "s"}` : ""].filter(Boolean).join(" + ") }} · {{ format.money(entry.value) }}</span>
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
              <span class="review__list-value">{{ reward.kind === "certificate" ? "Free night" : `+${format.points(reward.points)}` }}</span>
            </li>
          </ul>
        </section>

        <section v-if="review.nightsUsed.length" class="review__section" aria-labelledby="nights-title">
        <p class="section-label">Stayed for free</p>
        <h2 id="nights-title">Free nights <em>used</em></h2>
        <CertificateList :certificates="review.nightsUsed" :programs="portfolio.programs" :source="source" />
      </section>

      <section v-if="review.redemptions.length" class="review__section" aria-labelledby="redeemed-title">
          <p class="section-label">Booked with points</p>
          <h2 id="redeemed-title">Travel <em>redeemed</em></h2>
          <RedemptionList :redemptions="review.redemptions" :removable="false" />
        </section>
      </template>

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

const { portfolio, source } = usePortfolio();
const format = useFormat();

const sourceName = computed(() => (source.value === "custom" ? "your" : VALUATION_SOURCES[source.value].name));
const review = computed(() => (portfolio.value ? yearInReview(portfolio.value, year.value, source.value) : null));
const years = computed(() => (portfolio.value ? reviewYears(portfolio.value) : []));
// "12,000 points", "1 free night", or "12,000 points and 1 free night".
const earnedPhrase = computed(() => {
  const parts = [];
  if (review.value.pointsEarned || !review.value.nightsEarned) parts.push(`${format.points(review.value.pointsEarned)} points`);
  if (review.value.nightsEarned) parts.push(`${review.value.nightsEarned} free night${review.value.nightsEarned === 1 ? "" : "s"}`);
  return parts.join(" and ");
});
const hasActivity = computed(() => review.value && (review.value.rewardsEarned || review.value.redemptions.length || review.value.nightsUsed.length));
const earned = computed(() => (portfolio.value?.rewards || []).filter((reward) => reward.earnedAt?.startsWith(String(year.value))).sort((a, b) => b.earnedAt.localeCompare(a.earnedAt)));

const barWidth = (entry) => {
  const max = Math.max(...review.value.programs.map((item) => item.value), 0);
  return max ? Math.max(2, (entry.value / max) * 100) : 0;
};
</script>
