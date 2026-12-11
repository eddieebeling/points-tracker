<template>
  <div v-if="portfolio" class="view view--narrow">
    <PageHeader title="Add a reward" :back="back" />
    <RewardForm v-if="portfolio.programs.length" :programs="portfolio.programs" :initial-program-id="route.query.program" :saving="saving" @save="save" @cancel="navigateTo(back.to)" />
    <p v-else class="view__empty">Add a program first. <NuxtLink class="view__inline-link" to="/programs/new">Add a program</NuxtLink></p>
  </div>
</template>

<script setup>
useHead({ title: "Add a reward · Points" });
const route = useRoute();
const { portfolio, addReward } = usePortfolio();
const saving = ref(false);
const fromProgram = computed(() => portfolio.value?.programs.find((item) => item.id === route.query.program));
const back = computed(() => (fromProgram.value ? { to: `/programs/${fromProgram.value.id}`, label: fromProgram.value.name } : { to: "/rewards", label: "Rewards" }));

const save = async (reward) => {
  saving.value = true;
  try {
    await addReward(reward);
    await navigateTo(back.value.to, { replace: true });
  } catch { /* shown by the layout */ } finally { saving.value = false; }
};
</script>
