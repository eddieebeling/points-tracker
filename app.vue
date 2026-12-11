<template>
  <NuxtPage />
</template>

<script setup>
const { restoreTheme } = useTheme();
onMounted(restoreTheme);
</script>
