<template>
  <div v-if="portfolio" class="view">
    <PageHeader eyebrow="Checklist" title="Rewards">
      <template #actions><Button v-if="portfolio.programs.length" :to="'/rewards/new'" :icon="ICONS.arrow">Add reward</Button></template>
      Bonuses and offers you're working toward. Check one off when you earn it and its points are added to that program's balance.
    </PageHeader>

    <nav class="segmented" aria-label="Filter rewards">
      <NuxtLink class="segmented__item" :class="{ 'segmented__item--active': view === 'pending' }" :to="{ query: {} }" :aria-current="view === 'pending' ? 'page' : undefined">In progress ({{ pending.length }})</NuxtLink>
      <NuxtLink class="segmented__item" :class="{ 'segmented__item--active': view === 'earned' }" :to="{ query: { view: 'earned' } }" :aria-current="view === 'earned' ? 'page' : undefined">Earned ({{ earned.length }})</NuxtLink>
    </nav>

    <RewardList v-if="shown.length" :rewards="shown" :programs="portfolio.programs" :source="source" :busy-id="busyId" @toggle="toggle" />
    <p v-else class="view__empty">{{ emptyText }}</p>
  </div>
</template>

<script setup>
useHead({ title: "Rewards · Points" });

const route = useRoute();
const { portfolio, source, setRewardEarned } = usePortfolio();
const busyId = ref("");
const view = computed(() => (route.query.view === "earned" ? "earned" : "pending"));
const pending = computed(() => portfolio.value.rewards.filter((reward) => !reward.earnedAt).sort((a, b) => (a.dueDate || "9999").localeCompare(b.dueDate || "9999")));
const earned = computed(() => portfolio.value.rewards.filter((reward) => reward.earnedAt).sort((a, b) => b.earnedAt.localeCompare(a.earnedAt)));
const shown = computed(() => (view.value === "earned" ? earned.value : pending.value));
const emptyText = computed(() => {
  if (!portfolio.value.programs.length) return "Add a program first, then the rewards you're working toward.";
  return view.value === "earned" ? "Nothing earned yet. Rewards you check off show up here." : "Nothing in progress. Add a sign-up bonus or promotion you're working on.";
});

const toggle = async (reward, isEarned) => {
  busyId.value = reward.id;
  try { await setRewardEarned(reward.id, isEarned); } catch { /* shown by the layout */ } finally { busyId.value = ""; }
};
</script>
