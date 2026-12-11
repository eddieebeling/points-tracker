<template>
  <div class="view__empty">
    <p>That {{ what }} doesn't exist, or it was deleted.</p>
    <NuxtLink class="view__inline-link" :to="back">Go back</NuxtLink>
  </div>
</template>

<script setup>
defineProps({
  what: {
    type: String,
    required: true,
  },
  back: {
    type: String,
    required: true,
  },
});
</script>
