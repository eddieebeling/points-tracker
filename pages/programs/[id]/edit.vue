<template>
  <div v-if="portfolio" class="view view--narrow">
    <template v-if="program">
      <PageHeader :title="`Edit ${program.name}`" :back="{ to: `/programs/${program.id}`, label: program.name }" />
      <ProgramForm :program="program" :source="source" :saving="saving" @save="save" @cancel="navigateTo(`/programs/${program.id}`)" />
      <div class="danger-zone">
        <p>Deleting a program keeps its rewards and redemptions in your year in review.</p>
        <Button variant="secondary" :disabled="saving" @click="remove">Delete program</Button>
      </div>
    </template>
    <NotFound v-else what="program" back="/programs" />
  </div>
</template>

<script setup>
const route = useRoute();
const { portfolio, source, updateProgram, removeProgram } = usePortfolio();
const saving = ref(false);
const program = computed(() => portfolio.value?.programs.find((item) => item.id === route.params.id));

useHead(() => ({ title: `Edit ${program.value?.name || "program"} · Points` }));

const save = async (changes) => {
  saving.value = true;
  try {
    await updateProgram(program.value.id, changes);
    await navigateTo(`/programs/${route.params.id}`, { replace: true });
  } catch { /* shown by the layout */ } finally { saving.value = false; }
};

const remove = async () => {
  if (!window.confirm(`Delete ${program.value.name}?`)) return;
  saving.value = true;
  try {
    await removeProgram(program.value.id);
    await navigateTo("/programs", { replace: true });
  } catch { /* shown by the layout */ } finally { saving.value = false; }
};
</script>
