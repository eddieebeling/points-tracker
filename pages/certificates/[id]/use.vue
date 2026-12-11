<template>
  <div v-if="portfolio" class="view view--narrow">
    <template v-if="certificate">
      <PageHeader title="Use a free night" :back="back">{{ certificate.title }} · {{ certificate.programName }}</PageHeader>
      <form class="entry-form" @submit.prevent="save">
        <FormField label="Where you stayed">
          <input v-model="form.usedFor" class="form-field__control" type="text" required maxlength="120" placeholder="e.g. Andaz Scottsdale, 1 night">
        </FormField>
        <div class="entry-form__grid entry-form__grid--three">
          <FormField label="Night of">
            <input v-model="form.usedAt" class="form-field__control" type="date" :max="today" required>
          </FormField>
          <FormField label="Cash price ($)" hint="What the night would have cost in cash.">
            <input v-model.number="form.cashPrice" class="form-field__control" type="number" inputmode="decimal" min="0" step="0.01" required>
          </FormField>
          <FormField label="Taxes & fees paid ($)">
            <input v-model.number="form.feesPaid" class="form-field__control" type="number" inputmode="decimal" min="0" step="0.01">
          </FormField>
        </div>
        <p v-if="form.cashPrice" class="entry-form__preview">You saved {{ format.money(Math.max(0, (form.cashPrice || 0) - (form.feesPaid || 0))) }}.</p>
        <div class="entry-form__actions">
          <Button type="submit" :disabled="saving" :icon="ICONS.arrow">Mark as used</Button>
          <Button variant="secondary" :to="back.to">Cancel</Button>
        </div>
      </form>
    </template>
    <NotFound v-else what="free night" back="/programs" />
  </div>
</template>

<script setup>
useHead({ title: "Use a free night · Points" });
const route = useRoute();
const { portfolio, useCertificate } = usePortfolio();
const format = useFormat();
const saving = ref(false);
const today = new Date().toISOString().slice(0, 10);
const form = reactive({ usedFor: "", usedAt: today, cashPrice: null, feesPaid: 0 });
const certificate = computed(() => portfolio.value?.certificates.find((item) => item.id === route.params.id));
const back = computed(() => ({ to: `/programs/${certificate.value?.programId}`, label: certificate.value?.programName || "Program" }));

const save = async () => {
  saving.value = true;
  try {
    await useCertificate(certificate.value.id, { ...form });
    await navigateTo(back.value.to, { replace: true });
  } catch { /* shown by the layout */ } finally { saving.value = false; }
};
</script>
