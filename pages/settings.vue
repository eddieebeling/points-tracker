<template>
  <div v-if="portfolio" class="view">
    <PageHeader eyebrow="Preferences" title="Settings" />

    <section class="view__section view__section--first" aria-label="Valuation source">
      <ValuationSourcePicker :model-value="source" :valuations="valuations" :busy="savingSource" @update:model-value="changeSource" />
    </section>

    <section class="view__section" aria-labelledby="appearance-title">
      <h2 id="appearance-title" class="view__section-title">Appearance</h2>
      <div class="segmented" role="radiogroup" aria-labelledby="appearance-title">
        <button v-for="option in ['dark', 'light']" :key="option" class="segmented__item" :class="{ 'segmented__item--active': theme === option }" type="button" role="radio" :aria-checked="theme === option" @click="setTheme(option)">
          <AppIcon :name="option === 'dark' ? 'moon' : 'sun'" />{{ option === "dark" ? "Dark" : "Light" }}
        </button>
      </div>
    </section>

    <div class="view__section">
      <InstallPrompt />
    </div>

    <section class="view__section" aria-labelledby="account-title">
      <h2 id="account-title" class="view__section-title">Account</h2>
      <p v-if="email" class="settings__email">Signed in as {{ email }}</p>
      <Button :icon="ICONS.arrow" @click="signOut">Sign out</Button>
    </section>
  </div>
</template>

<script setup>
useHead({ title: "Settings · Points" });
const { portfolio, source, valuations, setSource } = usePortfolio();
const { theme, setTheme } = useTheme();
const { email, signOut } = useSession();
const savingSource = ref(false);

const changeSource = async (next) => {
  savingSource.value = true;
  try { await setSource(next); } catch { /* shown by the layout */ } finally { savingSource.value = false; }
};
</script>
