<template>
  <div class="login">
    <AppHeader />
    <main class="login__content shell">
      <p class="eyebrow"><span class="eyebrow__dot" aria-hidden="true"></span>Points tracker</p>
      <h1>What are your <em>points</em> worth?</h1>
      <p class="login__intro">Sign in to see the value of your rewards balances.</p>
      <form class="login__form" @submit.prevent="submit">
        <FormField label="Password">
          <input v-model="password" class="form-field__control" type="password" autocomplete="current-password" required>
        </FormField>
        <p v-if="error" class="login__error" role="alert">{{ error }}</p>
        <Button type="submit" :disabled="pending" icon="→">Sign in</Button>
      </form>
    </main>
  </div>
</template>

<script setup>
definePageMeta({ layout: "bare" });
useHead({ title: "Sign in · Points" });

const { signIn } = useSession();
const password = ref("");
const error = ref("");
const pending = ref(false);

const submit = async () => {
  pending.value = true;
  error.value = "";
  try {
    await signIn(password.value);
    await navigateTo("/", { replace: true });
  } catch (caught) {
    error.value = caught?.data?.statusMessage || "Sign-in failed. Try again.";
  } finally {
    pending.value = false;
  }
};
</script>
