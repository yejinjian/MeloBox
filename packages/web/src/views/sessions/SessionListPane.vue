<script setup lang="ts">
import { onMounted, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { Plus } from "lucide-vue-next";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { SessionSummary } from "@/dto/sessions";
import { SessionsService } from "@/services/sessions";
import { cn } from "@/lib/utils";

defineProps<{ embedded?: boolean }>();

const route = useRoute();
const router = useRouter();
const items = ref<SessionSummary[]>([]);
const error = ref<string | null>(null);
const loading = ref(true);

async function refresh() {
  loading.value = true;
  error.value = null;
  try {
    items.value = await SessionsService.list();
  } catch (err) {
    error.value = err instanceof Error ? err.message : "加载会话失败";
  } finally {
    loading.value = false;
  }
}

async function createSession() {
  try {
    const session = await SessionsService.create("agent");
    await refresh();
    await router.push({ name: "session-chat", params: { id: session.id } });
  } catch (err) {
    error.value = err instanceof Error ? err.message : "创建失败";
  }
}

function openSession(id: string) {
  void router.push({ name: "session-chat", params: { id } });
}

onMounted(() => {
  void refresh();
});
</script>

<template>
  <div class="relative flex h-full flex-col">
    <header class="material-chrome sticky top-0 z-10 px-4 py-3">
      <h1 class="display-title text-base font-semibold">会话</h1>
      <p class="text-xs text-muted-foreground">选择或新建对话</p>
    </header>

    <ScrollArea class="flex-1">
      <div class="space-y-1 p-2 pb-24">
        <p v-if="loading" class="px-2 py-6 text-center text-sm text-muted-foreground">加载中…</p>
        <p v-else-if="error" class="px-2 py-6 text-center text-sm text-destructive">{{ error }}</p>
        <p
          v-else-if="!items.length"
          class="px-2 py-6 text-center text-sm text-muted-foreground"
        >
          还没有会话，点右下角 + 开始。
        </p>
        <button
          v-for="item in items"
          :key="item.id"
          type="button"
          :class="
            cn(
              'pressable flex w-full flex-col rounded-xl px-3 py-2.5 text-left hover:bg-muted/70',
              route.params.id === item.id && 'bg-accent/90 shadow-sm',
            )
          "
          @click="openSession(item.id)"
        >
          <span class="truncate text-sm font-medium tracking-tight">{{
            item.title || "未命名会话"
          }}</span>
          <span class="text-xs text-muted-foreground">
            {{ item.mode }} · {{ item.messageCount }} 条 ·
            {{ new Date(item.updatedAt).toLocaleString() }}
          </span>
        </button>
      </div>
    </ScrollArea>

    <Button
      type="button"
      size="icon"
      class="absolute right-4 bottom-4 z-20 size-14 rounded-full shadow-lg shadow-primary/25 hover:shadow-xl"
      aria-label="新建会话"
      @click="createSession"
    >
      <Plus class="size-6" />
    </Button>
  </div>
</template>
