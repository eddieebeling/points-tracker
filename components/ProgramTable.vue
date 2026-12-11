<template>
  <table class="program-table">
    <caption class="sr-only">Your points programs and their estimated value</caption>
    <thead>
      <tr>
        <th scope="col">Program</th>
        <th scope="col" class="program-table__number">Balance</th>
        <th scope="col" class="program-table__number">Per point</th>
        <th scope="col" class="program-table__number">Value</th>
        <th scope="col"><span class="sr-only">Actions</span></th>
      </tr>
    </thead>
    <tbody>
      <tr v-for="program in sortedPrograms" :key="program.id" class="program-table__row">
        <th scope="row">
          <span class="program-table__program">
            <span class="program-table__name">{{ program.name }}</span>
            <span class="program-table__meta">{{ CATEGORIES[program.category] }}<template v-if="program.notes"> · {{ program.notes }}</template></span>
          </span>
        </th>
        <td class="program-table__number" data-label="Balance">{{ format.points(program.balance) }}</td>
        <td class="program-table__number" data-label="Per point">
          <span class="program-table__rate">
            {{ format.cents(valuationFor(program, source).centsPerPoint) }}
            <span class="program-table__source">{{ sourceTag(program) }}</span>
          </span>
        </td>
        <td class="program-table__number program-table__value" data-label="Value">{{ format.money(programValue(program, source)) }}</td>
        <td>
          <span class="program-table__actions">
            <Button variant="secondary" @click="$emit('edit', program)">Edit<span class="sr-only"> {{ program.name }}</span></Button>
            <Button variant="secondary" @click="$emit('remove', program)">Delete<span class="sr-only"> {{ program.name }}</span></Button>
          </span>
        </td>
      </tr>
    </tbody>
  </table>
</template>

<script setup>
import { CATEGORIES, VALUATION_SOURCES, programValue, valuationFor } from "#shared/programs.js";

const props = defineProps({
  programs: {
    type: Array,
    required: true,
  },
  source: {
    type: String,
    required: true,
  },
});

defineEmits(["edit", "remove"]);

const format = useFormat();
const sortedPrograms = computed(() => [...props.programs].sort((a, b) => programValue(b, props.source) - programValue(a, props.source)));
const sourceTag = (program) => {
  const used = valuationFor(program, props.source).source;
  return used === "custom" ? "Your value" : VALUATION_SOURCES[used].name;
};
</script>

<style lang="scss">
@use "~/assets/css/functions" as *;

.program-table {
  width: 100%;
  border-collapse: collapse;
  font-size: var(--ee-theme-font-size-supporting);

  th, td { padding: size(2.5) size(1.5); border-top: 1px solid var(--ee-theme-border-subtle); text-align: left; font-weight: 400; vertical-align: middle; }
  thead th { padding-top: size(0); border-top: 0; color: var(--ee-theme-text-secondary); font-size: var(--ee-theme-font-size-label); letter-spacing: .14em; text-transform: uppercase; }
  th:first-child, td:first-child { padding-left: size(0); }
  th:last-child, td:last-child { padding-right: size(0); }

  &__program { display: flex; flex-direction: column; gap: size(.75); }
  &__name { font-size: var(--ee-theme-font-size-body); }
  &__meta { color: var(--ee-theme-text-secondary); font-size: var(--ee-theme-font-size-meta); }
  th.program-table__number, td.program-table__number { text-align: right; font-variant-numeric: tabular-nums; white-space: nowrap; }
  &__rate { display: inline-flex; flex-direction: column; align-items: flex-end; gap: size(.5); }
  &__source { color: var(--ee-theme-text-note); font-size: var(--ee-theme-font-size-label); letter-spacing: .08em; text-transform: uppercase; }
  &__value { color: var(--ee-theme-accent-emphasis); font-family: var(--ee-theme-font-display); font-size: var(--ee-theme-font-size-emphasis); }
  &__actions { display: flex; justify-content: flex-end; gap: size(1); }

  @media (max-width: 800px) {
    thead { display: none; }
    tbody, tr, th, td { display: block; }
    &__row { padding: size(2.5) size(0); border-top: 1px solid var(--ee-theme-border-subtle); }
    th, td { padding: size(.5) size(0); border-top: 0; }
    &__program { margin-bottom: size(1.5); }
    td.program-table__number { display: flex; justify-content: space-between; text-align: left; }
    &__number::before { content: attr(data-label); color: var(--ee-theme-text-secondary); font-family: var(--ee-theme-font-body); font-size: var(--ee-theme-font-size-meta); }
    &__actions { justify-content: flex-start; margin-top: size(1.5); }
    &__rate { flex-direction: row; align-items: baseline; gap: size(1); }
  }
}
</style>
