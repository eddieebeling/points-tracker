<template>
  <form class="program-form" @submit.prevent="submit">
    <FormField v-if="!program" label="Start from a program" hint="Programs from this list are valued by your chosen source. Pick “Custom program” for anything else.">
      <select v-model="form.presetId" class="form-field__control" @change="applyPreset">
        <option :value="null">Custom program</option>
        <optgroup v-for="group in presetGroups" :key="group.category" :label="group.label">
          <option v-for="item in group.presets" :key="item.id" :value="item.id">{{ item.name }}</option>
        </optgroup>
      </select>
    </FormField>

    <div class="program-form__grid">
      <FormField label="Program name">
        <input v-model="form.name" class="form-field__control" type="text" required maxlength="100" placeholder="e.g. Marriott Bonvoy">
      </FormField>
      <FormField label="Type">
        <select v-model="form.category" class="form-field__control">
          <option v-for="(label, value) in CATEGORIES" :key="value" :value="value">{{ label }}</option>
        </select>
      </FormField>
      <FormField label="Points balance">
        <input v-model.number="form.balance" class="form-field__control" type="number" inputmode="numeric" min="0" step="1" required>
      </FormField>
      <FormField label="Your value per point (cents)" :hint="valueHint">
        <input v-model.number="form.centsPerPoint" class="form-field__control" type="number" inputmode="decimal" min="0" max="100" step="0.01" required>
      </FormField>
    </div>

    <FormField label="Membership number (optional)" hint="Hidden on the program page until you choose to show it. Never shown in lists.">
      <input v-model="form.memberNumber" class="form-field__control" type="text" maxlength="40" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="e.g. 123456789">
    </FormField>

    <FormField label="Notes (optional)">
      <input v-model="form.notes" class="form-field__control" type="text" maxlength="500" placeholder="e.g. Sign-up bonus, expires in 24 months">
    </FormField>

    <div class="program-form__actions">
      <Button type="submit" :disabled="saving" :icon="ICONS.arrow">{{ program ? "Save changes" : "Add program" }}</Button>
      <Button v-if="program" variant="secondary" @click="$emit('cancel')">Cancel</Button>
    </div>
  </form>
</template>

<script setup>
import { CATEGORIES, DEFAULT_SOURCE, PROGRAM_PRESETS, VALUATION_SOURCES, presetById, programValue, valuationFor } from "#shared/programs.js";

const props = defineProps({
  program: {
    type: Object,
    default: null,
  },
  source: {
    type: String,
    required: true,
  },
  saving: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits(["save", "cancel"]);

const blank = () => ({ name: "", category: "card", presetId: null, balance: 0, centsPerPoint: 1, notes: "", memberNumber: "" });
const form = reactive(blank());
const format = useFormat();

const reset = () => {
  const source = props.program || blank();
  Object.assign(form, { name: source.name, category: source.category, presetId: source.presetId ?? null, balance: source.balance, centsPerPoint: source.centsPerPoint, notes: source.notes || "", memberNumber: source.memberNumber || "" });
};

watch(() => props.program, reset, { immediate: true });

// Seed "your value" from the chosen source (or TPG when the source is Custom), so switching to Custom later starts somewhere sensible.
// Presets grouped by category for the select, alphabetical within each group.
const presetGroups = Object.entries(CATEGORIES)
  .map(([category, label]) => ({ category, label, presets: PROGRAM_PRESETS.filter((item) => item.category === category).sort((a, b) => a.name.localeCompare(b.name)) }))
  .filter((group) => group.presets.length);

const applyPreset = () => {
  const preset = presetById(form.presetId);
  if (!preset) return;
  // Seed "your value" from the chosen source, or the first source that values this program.
  const seedSource = [props.source, DEFAULT_SOURCE, "nerdwallet", "awardwallet"].find((key) => preset.values[key] !== undefined);
  Object.assign(form, { name: preset.name, category: preset.category, centsPerPoint: preset.values[seedSource] ?? form.centsPerPoint });
};

const valueHint = computed(() => {
  const draft = { presetId: form.presetId, balance: Number(form.balance) || 0, centsPerPoint: Number(form.centsPerPoint) || 0 };
  const used = valuationFor(draft, props.source);
  const estimate = `${format.points(draft.balance)} points ≈ ${format.money(programValue(draft, props.source))}`;

  if (used.source === "custom") {
    // A preset the chosen source doesn't value falls back to your value; say so.
    const unvalued = form.presetId && props.source !== "custom";
    return unvalued ? `${VALUATION_SOURCES[props.source].name} doesn't value this program, so your value is used. ${estimate}.` : estimate;
  }

  const sourceInfo = VALUATION_SOURCES[used.source];
  const note = presetById(form.presetId)?.notes?.[used.source];
  return `${sourceInfo.name} values these at ${format.cents(used.centsPerPoint)}, which is what the app uses. Your value applies when your source is Custom. ${estimate}.${note ? ` ${note}` : ""}`;
});

const submit = () => emit("save", { ...form });

defineExpose({ reset });
</script>

<style lang="scss">
@use "~/assets/css/functions" as *;

.program-form {
  display: flex;
  flex-direction: column;
  gap: size(3.5);
  max-width: size(100);

  &__grid { display: grid; grid-template-columns: 1fr 1fr; gap: size(3.5) size(3); }
  &__actions { display: flex; align-items: center; gap: size(2); }

  @media (max-width: 800px) {
    &__grid { grid-template-columns: 1fr; }
  }
}
</style>
