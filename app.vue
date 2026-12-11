<template>
  <NuxtPwaManifest />
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>

<script setup>
const { restoreTheme } = useTheme();
onMounted(restoreTheme);
</script>
