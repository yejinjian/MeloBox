<script setup lang="ts">
import { ref } from "vue";
import AppSplash from "@/components/brand/AppSplash.vue";
import AppShell from "@/layouts/AppShell.vue";

const splashDone = ref(false);
</script>

<template>
  <AppSplash v-if="!splashDone" @done="splashDone = true" />
  <div
    class="min-h-dvh transition-opacity duration-300"
    :class="splashDone ? 'opacity-100' : 'opacity-0'"
    :aria-hidden="splashDone ? undefined : 'true'"
  >
    <AppShell />
  </div>
</template>
