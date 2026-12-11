<template>
  <form class="entry-form" @submit.prevent="submit">
    <div class="entry-form__grid">
      <FormField label="Program">
        <select v-model="form.programId" class="form-field__control" required :disabled="Boolean(reward)">
          <option v-for="program in programs" :key="program.id" :value="program.id">{{ program.name }}</option>
        </select>
      </FormField>
      <FormField label="Points">
        <input v-model.number="form.points" class="form-field__control" type="number" inputmode="numeric" min="1" step="1" required>
      </FormField>
    </div>
    <FormField label="Reward">
      <input v-model="form.title" class="form-field__control" type="text" required maxlength="120" placeholder="e.g. Bonvoy card sign-up bonus">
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
      <label class="entry-form__option entry-form__option--top">
        <input v-model="form.addToBalance" type="checkbox">
        Add these points to my balance. Leave this off if your balance already includes them.
      </label>
    </div>

    <div class="entry-form__actions">
      <Button type="submit" :disabled="saving" icon="→">{{ reward ? "Save reward" : "Add reward" }}</Button>
      <Button variant="secondary" @click="$emit('cancel')">Cancel</Button>
    </div>
  </form>
</template>

<script setup>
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
const blank = () => ({ programId: startingProgram(), title: "", points: null, requirement: "", dueDate: "", status: "pending", earnedAt: today, addToBalance: false });
const form = reactive(blank());

watch(() => props.reward, (reward) => {
  Object.assign(form, blank(), reward ? { programId: reward.programId, title: reward.title, points: reward.points, requirement: reward.requirement, dueDate: reward.dueDate || "" } : {});
}, { immediate: true });

const submit = () => emit("save", { ...form, dueDate: form.dueDate || null });
</script>
