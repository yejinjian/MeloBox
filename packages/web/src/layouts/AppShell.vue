<script setup lang="ts">
import { computed } from "vue";
import { RouterLink, RouterView, useRoute } from "vue-router";
import { usePreferredReducedMotion } from "@vueuse/core";
import { AnimatePresence, motion } from "motion-v";
import MeloBoxMark from "@/components/brand/MeloBoxMark.vue";
import { mainNav } from "@/nav";
import { cn } from "@/lib/utils";

const route = useRoute();
const activePath = computed(() => route.path);
const reducedMotion = usePreferredReducedMotion();

const pageTransition = computed(() =>
  reducedMotion.value === "reduce"
    ? {
        initial: { opacity: 0 },
        animate: { opacity: 1 },
        exit: { opacity: 0 },
        transition: { duration: 0.2, ease: "easeOut" as const },
      }
    : {
        initial: { opacity: 0, y: 8 },
        animate: { opacity: 1, y: 0 },
        exit: { opacity: 0, y: -4 },
        transition: { type: "spring" as const, bounce: 0, duration: 0.35 },
      },
);
</script>

<template>
  <div class="flex min-h-dvh w-full flex-col md:flex-row">
    <aside
      class="material-chrome-heavy sticky top-0 hidden h-dvh w-56 shrink-0 border-r p-3 md:flex md:flex-col"
    >
      <div class="mb-4 flex items-center gap-2.5 px-2 pt-2">
        <MeloBoxMark class="size-8 shrink-0" :looking="false" />
        <div>
          <p class="display-title text-lg font-semibold leading-tight">MeloBox</p>
          <p class="text-xs text-muted-foreground">家庭中枢工作台</p>
        </div>
      </div>
      <nav class="flex flex-1 flex-col gap-1">
        <RouterLink
          v-for="item in mainNav"
          :key="item.name"
          :to="item.to"
          :class="
            cn(
              'pressable flex items-center gap-2 rounded-xl px-3 py-2 text-sm',
              item.match(activePath)
                ? 'bg-accent/90 text-accent-foreground shadow-sm'
                : 'text-muted-foreground hover:bg-muted/70 hover:text-foreground',
            )
          "
        >
          <component :is="item.icon" class="size-4 shrink-0" />
          <span>{{ item.label }}</span>
        </RouterLink>
      </nav>
    </aside>

    <main class="min-h-0 min-w-0 flex-1 pb-16 md:pb-0">
      <RouterView v-slot="{ Component, route: r }">
        <AnimatePresence mode="wait">
          <motion.div
            :key="r.fullPath"
            class="h-full min-h-0"
            v-bind="pageTransition"
          >
            <component :is="Component" />
          </motion.div>
        </AnimatePresence>
      </RouterView>
    </main>

    <nav
      class="material-chrome fixed inset-x-0 bottom-0 z-40 flex border-t md:hidden"
      style="padding-bottom: env(safe-area-inset-bottom, 0px)"
    >
      <RouterLink
        v-for="item in mainNav"
        :key="item.name"
        :to="item.to"
        :class="
          cn(
            'pressable flex flex-1 flex-col items-center gap-0.5 py-2 text-[10px]',
            item.match(activePath) ? 'text-primary' : 'text-muted-foreground',
          )
        "
      >
        <component :is="item.icon" class="size-5" />
        <span>{{ item.label }}</span>
      </RouterLink>
    </nav>
  </div>
</template>
