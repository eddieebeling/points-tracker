<template>
  <svg class="app-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <path :d="paths[name]" />
    <circle v-for="(dot, index) in dots[name] || []" :key="index" :cx="dot[0]" :cy="dot[1]" r="2" />
  </svg>
</template>

<script setup>
defineProps({
  name: {
    type: String,
    required: true,
  },
});

// Simple line icons drawn for this app, stroked in currentColor.
const paths = {
  overview: "M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H10v6H4a1 1 0 0 1-1-1z",
  programs: "M3 6h18v13H3z M3 10h18 M7 15h4",
  rewards: "M4 12l5 5L20 6",
  redemptions: "M6 3h12v18l-3-2-3 2-3-2-3 2z M9 8h6 M9 12h6",
  review: "M5 20V11 M12 20V5 M19 20v-6",
  settings: "M4 7h10 M18 7h2 M4 17h2 M10 17h10",
  back: "M15 18l-6-6 6-6",
  forward: "M9 6l6 6-6 6",
  plus: "M12 5v14 M5 12h14",
  sun: "M12 3v2 M12 19v2 M3 12h2 M19 12h2 M5.6 5.6l1.4 1.4 M17 17l1.4 1.4 M5.6 18.4L7 17 M17 7l1.4-1.4 M16 12a4 4 0 1 1-8 0a4 4 0 0 1 8 0z",
  share: "M12 3v12 M8 7l4-4 4 4 M6 11H5v10h14V11h-1",
  "add-square": "M4 4h16v16H4z M12 8v8 M8 12h8",
  moon: "M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z",
};

const dots = {
  settings: [[16, 7], [8, 17]],
};
</script>

<style lang="scss">
.app-icon {
  width: 22px;
  height: 22px;
  flex: none;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.6;
  stroke-linecap: round;
  stroke-linejoin: round;
}
</style>
