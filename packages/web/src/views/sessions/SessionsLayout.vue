<script setup lang="ts">
import { computed } from "vue";
import { RouterView, useRoute } from "vue-router";
import { useMediaQuery } from "@vueuse/core";
import SessionListPane from "./SessionListPane.vue";

const route = useRoute();
const isDesktop = useMediaQuery("(min-width: 768px)");
const isListRoute = computed(() => route.name === "sessions");
</script>

<template>
  <div class="flex h-[calc(100dvh-4rem)] md:h-dvh">
    <aside
      v-if="isDesktop"
      class="material-chrome flex w-72 shrink-0 flex-col border-r"
    >
      <SessionListPane embedded />
    </aside>

    <section v-if="!isDesktop && isListRoute" class="flex min-w-0 flex-1 flex-col">
      <SessionListPane />
    </section>

    <section v-else class="flex min-w-0 flex-1 flex-col">
      <div
        v-if="isDesktop && isListRoute"
        class="flex flex-1 items-center justify-center text-sm text-muted-foreground"
      >
        从左侧选择会话，或新建一个。
      </div>
      <RouterView v-else />
    </section>
  </div>
</template>
