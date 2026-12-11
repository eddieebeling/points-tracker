<template>
  <div v-if="portfolio" class="view view--narrow">
    <PageHeader title="Add a program" :back="{ to: '/programs', label: 'Programs' }" />
    <ProgramForm :source="source" :saving="saving" @save="save" @cancel="navigateTo('/programs')" />
  </div>
</template>

<script setup>
useHead({ title: "Add a program · Points" });
const { portfolio, source, addProgram } = usePortfolio();
const saving = ref(false);

const save = async (program) => {
  saving.value = true;
  try {
    const next = await addProgram(program);
    const created = next?.programs.at(-1);
    await navigateTo(created ? `/programs/${created.id}` : "/programs", { replace: true });
  } catch { /* shown by the layout */ } finally { saving.value = false; }
};
</script>
