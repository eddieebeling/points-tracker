<template>
  <div class="view" />
</template>

<script setup>
await navigateTo(`/review/${new Date().getUTCFullYear()}`, { replace: true });
</script>
