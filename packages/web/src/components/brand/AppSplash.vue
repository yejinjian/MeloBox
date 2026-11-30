<script setup lang="ts">
import { onMounted, onUnmounted, ref } from "vue";
import { useRouter } from "vue-router";
import MeloBoxMark from "./MeloBoxMark.vue";

const emit = defineEmits<{
  done: [];
}>();

type Phase = "boot" | "look" | "exit";

const phase = ref<Phase>("boot");
const visible = ref(true);
let cancelled = false;

function wait(ms: number) {
  return new Promise<void>((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

const router = useRouter();

onMounted(async () => {
  await wait(720);
  if (cancelled) return;

  phase.value = "look";

  await Promise.all([router.isReady().catch(() => undefined), wait(2000)]);
  if (cancelled) return;

  phase.value = "exit";
  await wait(520);
  if (cancelled) return;

  visible.value = false;
  emit("done");
});

onUnmounted(() => {
  cancelled = true;
});
</script>

<template>
  <Transition name="splash-fade">
    <div
      v-if="visible"
      class="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden bg-[#E8F4FC] dark:bg-[#071722]"
      aria-busy="true"
      aria-live="polite"
    >
      <div class="splash-stage" :class="[`splash-stage--${phase}`]">
        <MeloBoxMark
          class="size-24 shadow-lg shadow-[#269AEC]/25 sm:size-28"
          :looking="phase === 'look'"
        />
      </div>
    </div>
  </Transition>
</template>

<style scoped>
.splash-stage {
  transform: scale(0.72);
  opacity: 0;
}

.splash-stage--boot {
  animation: splash-enter 0.7s cubic-bezier(0.22, 1, 0.36, 1) forwards;
}

.splash-stage--look {
  transform: scale(1);
  opacity: 1;
}

.splash-stage--exit {
  animation: splash-exit 0.5s cubic-bezier(0.4, 0, 0.2, 1) forwards;
}

@keyframes splash-enter {
  from {
    opacity: 0;
    transform: scale(0.72);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

@keyframes splash-exit {
  from {
    opacity: 1;
    transform: scale(1);
  }
  to {
    opacity: 0;
    transform: scale(1.08);
  }
}

.splash-fade-leave-active {
  transition: opacity 0.2s ease;
}

.splash-fade-leave-to {
  opacity: 0;
}

@media (prefers-reduced-motion: reduce) {
  .splash-stage--boot,
  .splash-stage--exit {
    animation: none;
    opacity: 1;
    transform: none;
  }
}
</style>
