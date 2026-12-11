<template>
  <ul class="certificate-list">
    <li v-for="certificate in sorted" :key="certificate.id" class="certificate-list__item" :class="`certificate-list__item--${certificateStatus(certificate)}`">
      <span class="certificate-list__icon" aria-hidden="true"><AppIcon name="moon" /></span>
      <div class="certificate-list__body">
        <p class="certificate-list__title">{{ certificate.title }}</p>
        <p class="certificate-list__meta">
          <template v-if="showProgram">{{ certificate.programName }} · </template>{{ certificate.pointCap ? `Up to ${format.points(certificate.pointCap)} points` : "No point cap set" }}
        </p>
        <p class="certificate-list__status" :class="{ 'certificate-list__status--soon': expiringSoon(certificate) }">{{ statusLabel(certificate) }}</p>
      </div>
      <div class="certificate-list__amount">
        <span v-if="certificateStatus(certificate) === 'used'" class="certificate-list__value">{{ format.money(redemptionSavings(certificate)) }} saved</span>
        <span v-else-if="certificateStatus(certificate) === 'available' && certificate.pointCap" class="certificate-list__value">{{ format.money(certificateValue(certificate, programs, source)) }}</span>
      </div>
      <div class="certificate-list__actions">
        <Button v-if="certificateStatus(certificate) === 'available'" :to="`/certificates/${certificate.id}/use`" variant="secondary">Use<span class="sr-only"> {{ certificate.title }}</span></Button>
        <Button v-else-if="certificateStatus(certificate) === 'used'" variant="secondary" :disabled="busyId === certificate.id" @click="$emit('unuse', certificate)">Mark unused<span class="sr-only"> {{ certificate.title }}</span></Button>
      </div>
    </li>
  </ul>
</template>

<script setup>
import { certificateStatus, certificateValue, redemptionSavings } from "#shared/programs.js";

const props = defineProps({
  certificates: {
    type: Array,
    required: true,
  },
  programs: {
    type: Array,
    required: true,
  },
  source: {
    type: String,
    required: true,
  },
  showProgram: {
    type: Boolean,
    default: true,
  },
  busyId: {
    type: String,
    default: "",
  },
});

defineEmits(["unuse"]);

const format = useFormat();
const order = { available: 0, used: 1, expired: 2 };
const sorted = computed(() => [...props.certificates].sort((a, b) => order[certificateStatus(a)] - order[certificateStatus(b)] || (a.expiresAt || "9999").localeCompare(b.expiresAt || "9999")));

const daysLeft = (date) => Math.round((Date.parse(date) - Date.parse(new Date().toISOString().slice(0, 10))) / 86400000);
const expiringSoon = (certificate) => certificateStatus(certificate) === "available" && certificate.expiresAt && daysLeft(certificate.expiresAt) <= 60;

const statusLabel = (certificate) => {
  const status = certificateStatus(certificate);
  if (status === "used") return `Used ${format.date(certificate.usedAt)} · ${certificate.usedFor}`;
  if (status === "expired") return `Expired ${format.date(certificate.expiresAt)}`;
  if (!certificate.expiresAt) return "Available";
  const days = daysLeft(certificate.expiresAt);
  return days === 0 ? "Available · expires today" : `Available · expires ${format.date(certificate.expiresAt)} (${days} day${days === 1 ? "" : "s"})`;
};
</script>

<style lang="scss">
@use "~/assets/css/functions" as *;

.certificate-list {
  margin: size(0);
  padding: size(0);
  list-style: none;

  &__item { display: grid; grid-template-columns: auto 1fr auto auto; align-items: center; gap: size(3); padding: size(2.5) size(0); border-top: 1px solid var(--ee-theme-border-subtle); }
  &__icon .app-icon { width: 14px; height: 14px; }
  &__icon { display: grid; place-items: center; width: 28px; height: 28px; border: 1px solid var(--ee-theme-accent-emphasis); border-radius: 50%; color: var(--ee-theme-accent-emphasis); font-size: var(--ee-theme-font-size-supporting); }
  &__body p { margin: size(0); }
  &__title { font-size: var(--ee-theme-font-size-body); }
  &__meta { margin-top: size(.75) !important; color: var(--ee-theme-text-secondary); font-size: var(--ee-theme-font-size-meta); }
  &__status { margin-top: size(.75) !important; color: var(--ee-theme-text-note); font-size: var(--ee-theme-font-size-label); letter-spacing: .08em; text-transform: uppercase; }
  &__status--soon { color: var(--ee-theme-contrast); }
  &__amount { white-space: nowrap; }
  &__value { color: var(--ee-theme-accent-emphasis); font-family: var(--ee-theme-font-display); font-size: var(--ee-theme-font-size-emphasis); font-variant-numeric: tabular-nums; }

  &__item--used &__icon, &__item--expired &__icon { border-color: var(--ee-theme-border-control); color: var(--ee-theme-text-secondary); }
  &__item--expired &__title { color: var(--ee-theme-text-secondary); }

  @media (max-width: 800px) {
    &__item { grid-template-columns: auto 1fr; gap: size(1.5) size(2); align-items: start; }
    &__amount, &__actions { grid-column: 2; }
  }
}
</style>
