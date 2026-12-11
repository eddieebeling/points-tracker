<template>
  <div v-if="portfolio" class="view">
    <PageHeader eyebrow="Balances" title="Programs">
      <template #actions><Button :to="'/programs/new'" :icon="ICONS.arrow">Add program</Button></template>
      Valued with {{ sourceName }}. <NuxtLink class="view__inline-link" to="/settings">Change source</NuxtLink>
      <template v-if="VALUATION_SOURCES[source]?.attribution"><br>{{ VALUATION_SOURCES[source].attribution }}</template>
    </PageHeader>
    <ProgramTable v-if="portfolio.programs.length" :programs="portfolio.programs" :source="source" />
    <p v-else class="view__empty">No programs yet. Add your first balance and the app will estimate what it's worth.</p>
  </div>
</template>

<script setup>
import { VALUATION_SOURCES } from "#shared/programs.js";

useHead({ title: "Programs · Points" });
const { portfolio, source } = usePortfolio();
const sourceName = computed(() => (source.value === "custom" ? "your own values" : VALUATION_SOURCES[source.value].name));
</script>
