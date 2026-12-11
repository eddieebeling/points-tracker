<template>
  <div v-if="portfolio" class="view">
    <PageHeader eyebrow="Booked with points" title="Redemptions">
      <template #actions><Button v-if="portfolio.programs.length" :to="'/redemptions/new'" icon="+">Log redemption</Button></template>
      Points you've used for travel, and how much cash they saved you. Logging one takes the points out of that program's balance.
    </PageHeader>
    <RedemptionList v-if="portfolio.redemptions.length" :redemptions="portfolio.redemptions" @remove="remove" />
    <p v-else class="view__empty">No redemptions logged yet.</p>
  </div>
</template>

<script setup>
useHead({ title: "Redemptions · Points" });
const { portfolio, removeRedemption } = usePortfolio();

const remove = async (redemption) => {
  if (!window.confirm(`Delete “${redemption.title}”? Its ${redemption.points.toLocaleString()} points go back into your ${redemption.programName} balance.`)) return;
  try { await removeRedemption(redemption.id); } catch { /* shown by the layout */ }
};
</script>
