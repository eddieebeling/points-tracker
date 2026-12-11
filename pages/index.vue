<template>
  <div v-if="portfolio" class="view">
    <ValueSummary :programs="portfolio.programs" :rewards="portfolio.rewards" :certificates="portfolio.certificates" :history="portfolio.history" :source="source" />

    <div class="quick-actions">
      <template v-if="portfolio.programs.length">
        <Button to="/rewards/new" :icon="ICONS.arrow">Add reward</Button>
        <TextLink to="/redemptions/new" :icon="ICONS.arrow">Log redemption</TextLink>
        <TextLink to="/programs/new" :icon="ICONS.arrow">Add program</TextLink>
      </template>
      <Button v-else to="/programs/new" :icon="ICONS.arrow">Add program</Button>
    </div>

    <section class="view__section" aria-labelledby="up-next-title">
      <div class="view__section-head">
        <h2 id="up-next-title" class="view__section-title">Up next</h2>
        <NuxtLink v-if="pending.length" class="view__more" to="/rewards">All rewards<AppIcon name="forward" /></NuxtLink>
      </div>
      <RewardList v-if="pending.length" :rewards="pending.slice(0, 3)" :programs="portfolio.programs" :source="source" :busy-id="busyId" @toggle="toggle" />
      <p v-else class="view__empty">No rewards in progress. <NuxtLink class="view__inline-link" to="/rewards/new">Add one you're working toward</NuxtLink>.</p>
    </section>

    <section v-if="availableNights.length" class="view__section" aria-labelledby="free-nights-title">
      <h2 id="free-nights-title" class="view__section-title">Free nights to use</h2>
      <CertificateList :certificates="availableNights" :programs="portfolio.programs" :source="source" />
    </section>

    <section class="view__section" aria-labelledby="top-programs-title">
      <div class="view__section-head">
        <h2 id="top-programs-title" class="view__section-title">Your programs</h2>
        <NuxtLink v-if="portfolio.programs.length" class="view__more" to="/programs">All programs<AppIcon name="forward" /></NuxtLink>
      </div>
      <ProgramTable v-if="portfolio.programs.length" :programs="portfolio.programs" :source="source" :limit="4" />
      <p v-else class="view__empty">No programs yet. <NuxtLink class="view__inline-link" to="/programs/new">Add your first balance</NuxtLink> and the app will estimate what it's worth.</p>
    </section>
  </div>
</template>

<script setup>
import { certificateStatus } from "#shared/programs.js";

useHead({ title: "Overview · Points" });

const { portfolio, source, setRewardEarned } = usePortfolio();
const pending = computed(() => (portfolio.value?.rewards || []).filter((reward) => !reward.earnedAt).sort((a, b) => (a.dueDate || "9999").localeCompare(b.dueDate || "9999")));
const busyId = ref("");
const availableNights = computed(() => (portfolio.value?.certificates || []).filter((item) => certificateStatus(item) === "available"));

const toggle = async (reward, earned) => {
  busyId.value = reward.id;
  try { await setRewardEarned(reward.id, earned); } catch { /* shown by the layout */ } finally { busyId.value = ""; }
};
</script>
