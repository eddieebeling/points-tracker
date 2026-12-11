<template>
  <div v-if="portfolio" class="view view--narrow">
    <template v-if="reward">
      <PageHeader title="Edit reward" :back="{ to: '/rewards', label: 'Rewards' }" />
      <RewardForm :reward="reward" :programs="portfolio.programs" :saving="saving" @save="save" @cancel="navigateTo('/rewards')" />
      <div class="danger-zone">
        <p>{{ reward.earnedAt && reward.addedToBalance ? `Deleting removes its ${format.points(reward.points)} points from your ${reward.programName} balance.` : "Deleting doesn't change any balance." }}</p>
        <Button variant="secondary" :disabled="saving" @click="remove">Delete reward</Button>
      </div>
    </template>
    <NotFound v-else what="reward" back="/rewards" />
  </div>
</template>

<script setup>
useHead({ title: "Edit reward · Points" });
const route = useRoute();
const { portfolio, updateReward, removeReward } = usePortfolio();
const format = useFormat();
const saving = ref(false);
const reward = computed(() => portfolio.value?.rewards.find((item) => item.id === route.params.id));

const save = async (changes) => {
  saving.value = true;
  try {
    await updateReward(reward.value.id, changes);
    await navigateTo("/rewards", { replace: true });
  } catch { /* shown by the layout */ } finally { saving.value = false; }
};

const remove = async () => {
  if (!window.confirm(`Delete “${reward.value.title}”?`)) return;
  saving.value = true;
  try {
    await removeReward(reward.value.id);
    await navigateTo("/rewards", { replace: true });
  } catch { /* shown by the layout */ } finally { saving.value = false; }
};
</script>
