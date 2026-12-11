<template>
  <div class="login">
    <AppHeader />
    <main class="login__content shell">
      <p class="eyebrow"><span class="eyebrow__dot" aria-hidden="true"></span>Points tracker</p>
      <h1>What are your <em>points</em> worth?</h1>

      <form v-if="step === 'email'" class="login__form" @submit.prevent="sendCode">
        <p class="login__intro">Sign in with your email. We'll send you a 6-digit code, so there's no password to remember.</p>
        <FormField label="Email">
          <input ref="emailInput" v-model="email" class="form-field__control" type="email" autocomplete="email" inputmode="email" required>
        </FormField>
        <p v-if="error" class="login__error" role="alert">{{ error }}</p>
        <Button type="submit" :disabled="pending" :icon="ICONS.arrow">Email me a code</Button>
      </form>

      <form v-else class="login__form" @submit.prevent="verify">
        <p class="login__intro" role="status">If {{ email }} can sign in, a code is on its way. It expires in 10 minutes.</p>
        <FormField label="Sign-in code">
          <input ref="codeInput" v-model="code" class="form-field__control login__code" type="text" autocomplete="one-time-code" inputmode="numeric" pattern="\d{6}" maxlength="6" required>
        </FormField>
        <p v-if="error" class="login__error" role="alert">{{ error }}</p>
        <Button type="submit" :disabled="pending || code.length !== 6" :icon="ICONS.arrow">Sign in</Button>
        <div class="login__links">
          <button class="login__link" type="button" :disabled="cooldown > 0 || pending" @click="sendCode">{{ cooldown > 0 ? `Send a new code in ${cooldown}s` : "Send a new code" }}</button>
          <button class="login__link" type="button" @click="useDifferentEmail">Use a different email</button>
        </div>
      </form>
    </main>
  </div>
</template>

<script setup>
definePageMeta({ layout: "bare" });
useHead({ title: "Sign in · Points" });

const { requestCode, signIn } = useSession();
const step = ref("email");
const email = ref("");
const code = ref("");
const error = ref("");
const pending = ref(false);
const cooldown = ref(0);
const emailInput = ref(null);
const codeInput = ref(null);
let timer;

const startCooldown = () => {
  cooldown.value = 60;
  clearInterval(timer);
  timer = setInterval(() => {
    cooldown.value -= 1;
    if (cooldown.value <= 0) clearInterval(timer);
  }, 1000);
};

onBeforeUnmount(() => clearInterval(timer));

const sendCode = async () => {
  pending.value = true;
  error.value = "";
  try {
    await requestCode(email.value);
    step.value = "code";
    code.value = "";
    startCooldown();
    await nextTick();
    codeInput.value?.focus();
  } catch (caught) {
    error.value = caught?.data?.statusMessage || "We couldn't send a code. Try again.";
  } finally {
    pending.value = false;
  }
};

const verify = async () => {
  pending.value = true;
  error.value = "";
  try {
    await signIn(email.value, code.value);
    await navigateTo("/", { replace: true });
  } catch (caught) {
    error.value = caught?.data?.statusMessage || "Sign-in failed. Try again.";
  } finally {
    pending.value = false;
  }
};

const useDifferentEmail = async () => {
  step.value = "email";
  error.value = "";
  await nextTick();
  emailInput.value?.focus();
};
</script>
