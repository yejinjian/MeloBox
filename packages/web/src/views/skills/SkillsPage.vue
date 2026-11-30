<script setup lang="ts">
import { onMounted, ref } from "vue";
import { Button } from "@/components/ui/button";
import type { Skill } from "@/dto/sessions";
import { WorkspaceService } from "@/services/workspace";

const skills = ref<Skill[]>([]);
const selected = ref<Skill | null>(null);
const error = ref<string | null>(null);

async function refresh() {
  skills.value = await WorkspaceService.listSkills();
  if (selected.value) {
    selected.value = skills.value.find((s) => s.slug === selected.value?.slug) ?? null;
  }
}

async function toggle(skill: Skill) {
  try {
    await WorkspaceService.toggleSkill(skill.slug, !skill.enabled);
    await refresh();
  } catch (err) {
    error.value = err instanceof Error ? err.message : "切换失败";
  }
}

onMounted(() => {
  void refresh().catch((err) => {
    error.value = err instanceof Error ? err.message : "加载失败";
  });
});
</script>

<template>
  <div class="mx-auto grid max-w-5xl gap-4 p-4 md:grid-cols-[1fr_1.2fr] md:p-6">
    <section class="space-y-3">
      <header>
        <h1 class="text-xl font-semibold">技能库</h1>
        <p class="text-sm text-muted-foreground">启用 / 禁用内置技能</p>
      </header>
      <p v-if="error" class="text-sm text-destructive">{{ error }}</p>
      <ul class="space-y-2">
        <li
          v-for="skill in skills"
          :key="skill.slug"
          class="cursor-pointer rounded-lg border border-border bg-card p-3"
          @click="selected = skill"
        >
          <div class="flex items-start justify-between gap-2">
            <div>
              <p class="font-medium">{{ skill.name }}</p>
              <p class="text-xs text-muted-foreground">{{ skill.slug }}</p>
              <p class="mt-1 text-sm text-muted-foreground">{{ skill.description }}</p>
            </div>
            <Button size="sm" variant="outline" @click.stop="toggle(skill)">
              {{ skill.enabled ? "禁用" : "启用" }}
            </Button>
          </div>
        </li>
      </ul>
    </section>
    <section class="rounded-lg border border-border bg-card p-4">
      <template v-if="selected">
        <h2 class="font-semibold">{{ selected.name }}</h2>
        <p class="text-xs text-muted-foreground">{{ selected.slug }}</p>
        <pre class="mt-3 max-h-[60vh] overflow-auto whitespace-pre-wrap text-xs">{{
          selected.body
        }}</pre>
      </template>
      <p v-else class="text-sm text-muted-foreground">选择左侧技能查看详情</p>
    </section>
  </div>
</template>
