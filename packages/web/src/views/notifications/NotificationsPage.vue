<script setup lang="ts">
import { onMounted, ref } from "vue";
import type { NotificationItem } from "@/dto/sessions";
import { WorkspaceService } from "@/services/workspace";

const items = ref<NotificationItem[]>([]);
const error = ref<string | null>(null);

onMounted(async () => {
  try {
    items.value = await WorkspaceService.listNotifications();
  } catch (err) {
    error.value = err instanceof Error ? err.message : "加载失败";
  }
});
</script>

<template>
  <div class="mx-auto max-w-3xl space-y-4 p-4 md:p-6">
    <header>
      <h1 class="text-xl font-semibold">通知</h1>
      <p class="text-sm text-muted-foreground">投递记录与离线兜底</p>
    </header>
    <p v-if="error" class="text-sm text-destructive">{{ error }}</p>
    <ul class="space-y-2">
      <li
        v-for="n in items"
        :key="n.id"
        class="rounded-lg border border-border bg-card p-3"
      >
        <p class="font-medium">{{ n.title }}</p>
        <p class="text-xs text-muted-foreground">{{ n.status }} · {{ n.createdAt }}</p>
        <p class="mt-1 text-sm">{{ n.body }}</p>
      </li>
      <li v-if="!items.length" class="text-sm text-muted-foreground">暂无通知</li>
    </ul>
  </div>
</template>
