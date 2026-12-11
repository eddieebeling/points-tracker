<template>
  <div>
    <AppHeader signed-in />
    <main class="dashboard shell">
      <p v-if="!portfolio && !error">Loading your points…</p>

      <template v-if="portfolio">
        <ValueSummary :programs="portfolio.programs" :rewards="portfolio.rewards" :history="portfolio.history" :source="source" />

        <section class="dashboard__source" aria-label="Valuation source">
          <ValuationSourcePicker :model-value="source" :busy="savingSource" @update:model-value="changeSource" />
        </section>

        <section class="dashboard__section" aria-labelledby="programs-title">
          <div class="dashboard__section-head">
            <div>
              <p class="section-label">Balances</p>
              <h2 id="programs-title">Your <em>programs</em></h2>
            </div>
          </div>
          <ProgramTable v-if="portfolio.programs.length" :programs="portfolio.programs" :source="source" @edit="startEdit" @remove="remove" />
          <p v-else class="dashboard__empty">No programs yet. Add your first balance below and the app will estimate what it's worth.</p>
        </section>

        <section class="dashboard__section" aria-labelledby="rewards-title">
          <div class="dashboard__section-head">
            <div>
              <p class="section-label">Checklist</p>
              <h2 id="rewards-title">Rewards to <em>earn</em></h2>
            </div>
            <Button v-if="portfolio.programs.length && !rewardFormOpen" variant="secondary" @click="openRewardForm()">Add a reward</Button>
          </div>
          <p class="dashboard__intro">Track bonuses and offers you're working toward. Check one off when you earn it and its points are added to that program's balance.</p>

          <RewardForm v-if="rewardFormOpen" :reward="editingReward" :programs="portfolio.programs" :saving="saving" @save="saveReward" @cancel="closeRewardForm" />

          <RewardList v-if="pendingRewards.length" :rewards="pendingRewards" :programs="portfolio.programs" :source="source" :busy-id="busyRewardId" @toggle="toggleReward" @edit="openRewardForm" @remove="removeReward" />
          <p v-else-if="!rewardFormOpen" class="dashboard__empty">{{ portfolio.programs.length ? "Nothing in progress. Add a sign-up bonus or promotion you're working on." : "Add a program first, then the rewards you're working toward." }}</p>

          <details v-if="earnedRewards.length" class="dashboard__earned">
            <summary>Earned ({{ earnedRewards.length }})</summary>
            <RewardList :rewards="earnedRewards" :programs="portfolio.programs" :source="source" :busy-id="busyRewardId" @toggle="toggleReward" @edit="openRewardForm" @remove="removeReward" />
          </details>
        </section>

        <section class="dashboard__section" aria-labelledby="redemptions-title">
          <div class="dashboard__section-head">
            <div>
              <p class="section-label">Redemptions</p>
              <h2 id="redemptions-title">Points <em>spent</em></h2>
            </div>
            <Button v-if="portfolio.programs.length && !redemptionFormOpen" variant="secondary" @click="redemptionFormOpen = true">Log a redemption</Button>
          </div>
          <p class="dashboard__intro">Log points you use for travel to see how much you saved. The points come out of that program's balance.</p>

          <RedemptionForm v-if="redemptionFormOpen" :programs="portfolio.programs" :saving="saving" @save="saveRedemption" @cancel="redemptionFormOpen = false" />
          <RedemptionList v-if="portfolio.redemptions.length" :redemptions="portfolio.redemptions" @remove="removeRedemption" />
          <p v-else-if="!redemptionFormOpen" class="dashboard__empty">No redemptions logged yet.</p>
        </section>

        <section id="program-form" class="dashboard__section" aria-labelledby="form-title">
          <div class="dashboard__section-head">
            <div>
              <p class="section-label">{{ editing ? "Update" : "Add" }}</p>
              <h2 id="form-title" ref="formTitle" tabindex="-1">{{ editing ? editing.name : "Add a program" }}</h2>
            </div>
          </div>
          <ProgramForm ref="form" :program="editing" :source="source" :saving="saving" @save="save" @cancel="editing = null" />
        </section>
      </template>

      <p v-if="error" class="dashboard__error" role="alert">{{ error }}</p>
    </main>
  </div>
</template>

<script setup>
useHead({ title: "Points" });

const {
  portfolio, error, load, addProgram, updateProgram, removeProgram, setSource,
  addReward, updateReward, setRewardEarned, removeReward: deleteReward, addRedemption, removeRedemption: deleteRedemption,
} = usePortfolio();

const source = computed(() => portfolio.value?.settings?.valuationSource || "tpg");
const pendingRewards = computed(() => (portfolio.value?.rewards || []).filter((reward) => !reward.earnedAt).sort((a, b) => (a.dueDate || "9999").localeCompare(b.dueDate || "9999")));
const earnedRewards = computed(() => (portfolio.value?.rewards || []).filter((reward) => reward.earnedAt).sort((a, b) => b.earnedAt.localeCompare(a.earnedAt)));

const editing = ref(null);
const saving = ref(false);
const savingSource = ref(false);
const busyRewardId = ref("");
const rewardFormOpen = ref(false);
const editingReward = ref(null);
const redemptionFormOpen = ref(false);
const form = ref(null);
const formTitle = ref(null);

onMounted(load);

// Runs a save and reports whether it worked; usePortfolio shows any error message.
const attempt = async (action) => {
  saving.value = true;
  try {
    await action();
    return true;
  } catch {
    return false;
  } finally {
    saving.value = false;
  }
};

const changeSource = async (next) => {
  savingSource.value = true;
  try {
    await setSource(next);
  } catch {
    // usePortfolio shows the error message.
  } finally {
    savingSource.value = false;
  }
};

const startEdit = async (program) => {
  editing.value = program;
  await nextTick();
  formTitle.value?.scrollIntoView({ behavior: "smooth", block: "start" });
  formTitle.value?.focus({ preventScroll: true });
};

const save = async (program) => {
  const ok = await attempt(() => (editing.value ? updateProgram(editing.value.id, program) : addProgram(program)));
  if (ok) {
    editing.value = null;
    form.value?.reset();
  }
};

const remove = async (program) => {
  if (!window.confirm(`Delete ${program.name}? Its rewards and redemptions stay in your year in review.`)) return;
  const ok = await attempt(() => removeProgram(program.id));
  if (ok && editing.value?.id === program.id) editing.value = null;
};

const openRewardForm = (reward = null) => {
  editingReward.value = reward;
  rewardFormOpen.value = true;
};

const closeRewardForm = () => {
  rewardFormOpen.value = false;
  editingReward.value = null;
};

const saveReward = async (reward) => {
  const ok = await attempt(() => (editingReward.value ? updateReward(editingReward.value.id, reward) : addReward(reward)));
  if (ok) closeRewardForm();
};

const toggleReward = async (reward, earned) => {
  busyRewardId.value = reward.id;
  try {
    await setRewardEarned(reward.id, earned);
  } catch {
    // usePortfolio shows the error message.
  } finally {
    busyRewardId.value = "";
  }
};

const removeReward = async (reward) => {
  const note = reward.earnedAt && reward.addedToBalance ? ` Its ${reward.points.toLocaleString()} points will come out of your ${reward.programName} balance.` : "";
  if (!window.confirm(`Delete “${reward.title}”?${note}`)) return;
  await attempt(() => deleteReward(reward.id));
};

const saveRedemption = async (redemption) => {
  const ok = await attempt(() => addRedemption(redemption));
  if (ok) redemptionFormOpen.value = false;
};

const removeRedemption = async (redemption) => {
  if (!window.confirm(`Delete “${redemption.title}”? Its ${redemption.points.toLocaleString()} points go back into your ${redemption.programName} balance.`)) return;
  await attempt(() => deleteRedemption(redemption.id));
};
</script>
