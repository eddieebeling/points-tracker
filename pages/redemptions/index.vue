<template>
  <div v-if="portfolio" class="view">
    <PageHeader eyebrow="Booked with points" title="Redemptions">
      <template #actions><Button v-if="portfolio.programs.length" :to="'/redemptions/new'" :icon="ICONS.arrow">Log redemption</Button></template>
      Points you've used for travel, and how much cash they saved you. Logging one takes the points out of that program's balance.
    </PageHeader>
    <RedemptionList v-if="portfolio.redemptions.length" :redemptions="portfolio.redemptions" @remove="remove" />
    <p v-else class="view__empty">No redemptions logged yet.</p>

    <section v-if="usedNights.length" class="view__section" aria-labelledby="used-nights-title">
      <h2 id="used-nights-title" class="view__section-title">Free nights used</h2>
      <CertificateList :certificates="usedNights" :programs="portfolio.programs" :source="source" :busy-id="busyId" @unuse="unuse" />
    </section>
  </div>
</template>

<script setup>
useHead({ title: "Redemptions · Points" });
const { portfolio, source, removeRedemption, unuseCertificate } = usePortfolio();
const busyId = ref("");
const usedNights = computed(() => portfolio.value.certificates.filter((item) => item.usedAt));

const unuse = async (certificate) => {
  if (!window.confirm(`Mark “${certificate.title}” as unused?`)) return;
  busyId.value = certificate.id;
  try { await unuseCertificate(certificate.id); } catch { /* shown by the layout */ } finally { busyId.value = ""; }
};

const remove = async (redemption) => {
  if (!window.confirm(`Delete “${redemption.title}”? Its ${redemption.points.toLocaleString()} points go back into your ${redemption.programName} balance.`)) return;
  try { await removeRedemption(redemption.id); } catch { /* shown by the layout */ }
};
</script>
