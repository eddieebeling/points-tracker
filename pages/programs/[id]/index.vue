<template>
  <div v-if="portfolio" class="view">
    <template v-if="program">
      <PageHeader :eyebrow="CATEGORIES[program.category]" :title="program.name" :back="{ to: '/programs', label: 'Programs' }">
        <template #actions>
          <TextLink :to="`/programs/${program.id}/edit`" :icon="ICONS.arrow">Edit program</TextLink>
        </template>
        <template v-if="program.notes">{{ program.notes }}</template>
      </PageHeader>

      <dl class="detail-stats">
        <div class="detail-stats__item">
          <dt>Balance</dt>
          <dd>{{ format.points(program.balance) }}</dd>
        </div>
        <div class="detail-stats__item">
          <dt>Per point</dt>
          <dd>{{ format.cents(valuation.centsPerPoint) }}</dd>
          <span class="detail-stats__note">{{ valuation.source === "custom" ? "Your value" : VALUATION_SOURCES[valuation.source].name }}</span>
        </div>
        <div class="detail-stats__item detail-stats__item--accent">
          <dt>Value</dt>
          <dd>{{ format.money(programValue(program, source)) }}</dd>
        </div>
      </dl>

      <MemberNumber v-if="program.memberNumber" :value="program.memberNumber" />

      <div class="quick-actions">
        <Button :to="`/rewards/new?program=${program.id}`" :icon="ICONS.arrow">Add reward</Button>
        <TextLink :to="`/redemptions/new?program=${program.id}`" :icon="ICONS.arrow">Log redemption</TextLink>
      </div>

      <section class="view__section" aria-labelledby="program-rewards-title">
        <h2 id="program-rewards-title" class="view__section-title">Rewards</h2>
        <RewardList v-if="rewards.length" :rewards="rewards" :programs="portfolio.programs" :source="source" :busy-id="busyId" @toggle="toggle" />
        <p v-else class="view__empty">No rewards for this program yet.</p>
      </section>

      <section v-if="certificates.length" class="view__section" aria-labelledby="program-nights-title">
        <h2 id="program-nights-title" class="view__section-title">Free nights</h2>
        <CertificateList :certificates="certificates" :programs="portfolio.programs" :source="source" :show-program="false" :busy-id="busyId" @unuse="unuse" />
      </section>

      <section class="view__section" aria-labelledby="program-redemptions-title">
        <h2 id="program-redemptions-title" class="view__section-title">Redemptions</h2>
        <RedemptionList v-if="redemptions.length" :redemptions="redemptions" :removable="false" />
        <p v-else class="view__empty">No redemptions logged for this program.</p>
      </section>
    </template>
    <NotFound v-else what="program" back="/programs" />
  </div>
</template>

<script setup>
import { CATEGORIES, VALUATION_SOURCES, programValue, valuationFor } from "#shared/programs.js";

const route = useRoute();
const { portfolio, source, setRewardEarned, unuseCertificate } = usePortfolio();
const format = useFormat();
const busyId = ref("");

const program = computed(() => portfolio.value?.programs.find((item) => item.id === route.params.id));
const valuation = computed(() => valuationFor(program.value, source.value));
const rewards = computed(() => portfolio.value.rewards.filter((reward) => reward.programId === route.params.id).sort((a, b) => Number(Boolean(a.earnedAt)) - Number(Boolean(b.earnedAt))));
const redemptions = computed(() => portfolio.value.redemptions.filter((item) => item.programId === route.params.id));
const certificates = computed(() => portfolio.value.certificates.filter((item) => item.programId === route.params.id));

useHead(() => ({ title: `${program.value?.name || "Program"} · Points` }));

const unuse = async (certificate) => {
  if (!window.confirm(`Mark “${certificate.title}” as unused?`)) return;
  busyId.value = certificate.id;
  try { await unuseCertificate(certificate.id); } catch { /* shown by the layout */ } finally { busyId.value = ""; }
};

const toggle = async (reward, earned) => {
  busyId.value = reward.id;
  try { await setRewardEarned(reward.id, earned); } catch { /* shown by the layout */ } finally { busyId.value = ""; }
};
</script>
