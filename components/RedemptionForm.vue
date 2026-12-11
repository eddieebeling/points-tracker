<template>
  <form class="entry-form" @submit.prevent="$emit('save', { ...form })">
    <div class="entry-form__grid">
      <FormField label="Program">
        <select v-model="form.programId" class="form-field__control" required>
          <option v-for="program in programs" :key="program.id" :value="program.id">{{ program.name }}</option>
        </select>
      </FormField>
      <FormField label="Date">
        <input v-model="form.date" class="form-field__control" type="date" :max="today" required>
      </FormField>
    </div>
    <FormField label="What you booked">
      <input v-model="form.title" class="form-field__control" type="text" required maxlength="120" placeholder="e.g. 3 nights, JW Marriott Scottsdale">
    </FormField>
    <div class="entry-form__grid entry-form__grid--three">
      <FormField label="Points used">
        <input v-model.number="form.points" class="form-field__control" type="number" inputmode="numeric" min="1" step="1" required>
      </FormField>
      <FormField label="Cash price ($)" hint="What the same booking would have cost in cash.">
        <input v-model.number="form.cashPrice" class="form-field__control" type="number" inputmode="decimal" min="0" step="0.01" required>
      </FormField>
      <FormField label="Taxes & fees paid ($)">
        <input v-model.number="form.feesPaid" class="form-field__control" type="number" inputmode="decimal" min="0" step="0.01">
      </FormField>
    </div>
    <p v-if="preview" class="entry-form__preview">You saved {{ format.money(preview.saved) }}, or {{ format.cents(preview.cents) }} per point.</p>
    <div class="entry-form__actions">
      <Button type="submit" :disabled="saving" :icon="ICONS.arrow">Log redemption</Button>
      <Button variant="secondary" @click="$emit('cancel')">Cancel</Button>
    </div>
  </form>
</template>

<script setup>
import { redemptionCentsPerPoint, redemptionSavings } from "#shared/programs.js";

const props = defineProps({
  programs: {
    type: Array,
    required: true,
  },
  initialProgramId: {
    type: String,
    default: "",
  },
  saving: {
    type: Boolean,
    default: false,
  },
});

defineEmits(["save", "cancel"]);

const format = useFormat();
const today = new Date().toISOString().slice(0, 10);
const startingProgram = props.programs.some((item) => item.id === props.initialProgramId) ? props.initialProgramId : props.programs[0]?.id || "";
const form = reactive({ programId: startingProgram, date: today, title: "", points: null, cashPrice: null, feesPaid: 0 });

const preview = computed(() => {
  const draft = { points: Number(form.points) || 0, cashPrice: Number(form.cashPrice) || 0, feesPaid: Number(form.feesPaid) || 0 };
  return draft.points && draft.cashPrice ? { saved: redemptionSavings(draft), cents: redemptionCentsPerPoint(draft) } : null;
});
</script>
