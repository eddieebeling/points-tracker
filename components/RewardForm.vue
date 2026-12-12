<template>
  <form class="entry-form" @submit.prevent="submit">
    <fieldset class="entry-form__choice">
      <legend class="form-field__label">Type of reward</legend>
      <label class="entry-form__option"><input v-model="form.kind" type="radio" value="points" :disabled="kindLocked"> Points</label>
      <label class="entry-form__option"><input v-model="form.kind" type="radio" value="certificate" :disabled="kindLocked"> Free night certificate</label>
    </fieldset>

    <div class="entry-form__grid">
      <FormField label="Program">
        <select v-model="form.programId" class="form-field__control" required :disabled="Boolean(reward)">
          <optgroup v-if="programs.length" label="Your programs">
            <option v-for="program in programs" :key="program.id" :value="program.id">{{ program.name }}</option>
          </optgroup>
          <template v-if="!reward">
            <optgroup v-for="group in otherPrograms" :key="group.category" :label="`${group.label} (new)`">
              <option v-for="preset in group.presets" :key="preset.id" :value="`preset:${preset.id}`">{{ preset.name }}</option>
            </optgroup>
          </template>
        </select>
      </FormField>
      <FormField v-if="form.kind === 'points'" label="Points">
        <input v-model.number="form.points" class="form-field__control" type="number" inputmode="numeric" min="1" step="1" required>
      </FormField>
      <FormField v-else label="Point cap (optional)" hint="The most a night can cost, e.g. 35000 for “up to 35,000 points”. Used to estimate its value.">
        <input v-model.number="form.pointCap" class="form-field__control" type="number" inputmode="numeric" min="1" step="1">
      </FormField>
    </div>
    <FormField label="Reward">
      <input v-model="form.title" class="form-field__control" type="text" required maxlength="120" :placeholder="form.kind === 'points' ? 'e.g. Bonvoy card sign-up bonus' : 'e.g. Bonvoy card anniversary free night'">
    </FormField>
    <FormField v-if="form.kind === 'certificate'" label="Certificate expires (optional)" hint="Usually a year after it's issued. Leave blank until you have it.">
      <input v-model="form.certExpiresAt" class="form-field__control" type="date">
    </FormField>
    <div class="entry-form__grid">
      <FormField label="What it takes (optional)">
        <input v-model="form.requirement" class="form-field__control" type="text" maxlength="300" placeholder="e.g. Spend $3,000 in 3 months">
      </FormField>
      <FormField label="Due date (optional)">
        <input v-model="form.dueDate" class="form-field__control" type="date">
      </FormField>
    </div>

    <fieldset v-if="!reward" class="entry-form__choice">
      <legend class="form-field__label">Status</legend>
      <label class="entry-form__option"><input v-model="form.status" type="radio" value="pending"> Still working on it</label>
      <label class="entry-form__option"><input v-model="form.status" type="radio" value="earned"> Already earned</label>
    </fieldset>

    <div v-if="!reward && form.status === 'earned'" class="entry-form__grid">
      <FormField label="Earned on">
        <input v-model="form.earnedAt" class="form-field__control" type="date" :max="today" required>
      </FormField>
      <label v-if="form.kind === 'points'" class="entry-form__option entry-form__option--top">
        <input v-model="form.addToBalance" type="checkbox">
        Add these points to my balance. Leave this off if your balance already includes them.
      </label>
    </div>

    <div class="entry-form__actions">
      <Button type="submit" :disabled="saving" :icon="ICONS.arrow">{{ reward ? "Save reward" : "Add reward" }}</Button>
      <Button variant="secondary" @click="$emit('cancel')">Cancel</Button>
    </div>
  </form>
</template>

<script setup>
import { CATEGORIES, PROGRAM_PRESETS } from "#shared/programs.js";

const props = defineProps({
  reward: {
    type: Object,
    default: null,
  },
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

const emit = defineEmits(["save", "cancel"]);

const today = new Date().toISOString().slice(0, 10);
const startingProgram = () => (props.programs.some((item) => item.id === props.initialProgramId) ? props.initialProgramId : props.programs[0]?.id || "");
const blank = () => ({ kind: "points", programId: startingProgram(), title: "", points: null, pointCap: null, certExpiresAt: "", requirement: "", dueDate: "", status: "pending", earnedAt: today, addToBalance: false });
// Listed programs you don't track yet, by category. Choosing one adds it (balance 0) when the reward is saved.
const otherPrograms = computed(() => {
  const tracked = new Set(props.programs.map((item) => item.presetId).filter(Boolean));
  return Object.entries(CATEGORIES)
    .map(([category, label]) => ({ category, label, presets: PROGRAM_PRESETS.filter((item) => item.category === category && !tracked.has(item.id)).sort((a, b) => a.name.localeCompare(b.name)) }))
    .filter((group) => group.presets.length);
});

// The type can't change once a reward is earned; uncheck it first.
const kindLocked = computed(() => Boolean(props.reward?.earnedAt));
const form = reactive(blank());

watch(() => props.reward, (reward) => {
  Object.assign(form, blank(), reward ? { kind: reward.kind || "points", programId: reward.programId, title: reward.title, points: reward.points, pointCap: reward.pointCap, certExpiresAt: reward.certExpiresAt || "", requirement: reward.requirement, dueDate: reward.dueDate || "" } : {});
}, { immediate: true });

const submit = () => {
  const [programId, presetId] = form.programId.startsWith("preset:") ? ["", form.programId.slice(7)] : [form.programId, null];
  emit("save", { ...form, programId, presetId, dueDate: form.dueDate || null, certExpiresAt: form.certExpiresAt || null, pointCap: form.pointCap || null });
};
</script>
