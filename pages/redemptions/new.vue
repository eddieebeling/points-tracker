<template>
  <div v-if="portfolio" class="view view--narrow">
    <PageHeader title="Log a redemption" :back="back" />
    <RedemptionForm v-if="portfolio.programs.length" :programs="portfolio.programs" :initial-program-id="route.query.program" :saving="saving" @save="save" @cancel="navigateTo(back.to)" />
    <p v-else class="view__empty">Add a program first. <NuxtLink class="view__inline-link" to="/programs/new">Add a program</NuxtLink></p>
  </div>
</template>

<script setup>
useHead({ title: "Log a redemption · Points" });
const route = useRoute();
const { portfolio, addRedemption } = usePortfolio();
const saving = ref(false);
const fromProgram = computed(() => portfolio.value?.programs.find((item) => item.id === route.query.program));
const back = computed(() => (fromProgram.value ? { to: `/programs/${fromProgram.value.id}`, label: fromProgram.value.name } : { to: "/redemptions", label: "Redemptions" }));

const save = async (redemption) => {
  saving.value = true;
  try {
    await addRedemption(redemption);
    await navigateTo(back.value.to, { replace: true });
  } catch { /* shown by the layout */ } finally { saving.value = false; }
};
</script>
