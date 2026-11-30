<script setup lang="ts">
import { onMounted, ref } from "vue";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { WikiPage } from "@/dto/sessions";
import { WorkspaceService } from "@/services/workspace";

const pages = ref<WikiPage[]>([]);
const q = ref("");
const draft = ref({ slug: "", title: "", content: "" });
const error = ref<string | null>(null);

async function refresh() {
  pages.value = await WorkspaceService.listWiki(q.value.trim() || undefined);
}

async function save() {
  if (!draft.value.slug.trim() || !draft.value.content.trim()) return;
  try {
    await WorkspaceService.writeWiki({
      slug: draft.value.slug.trim(),
      title: draft.value.title.trim() || undefined,
      content: draft.value.content.trim(),
    });
    draft.value = { slug: "", title: "", content: "" };
    await refresh();
  } catch (err) {
    error.value = err instanceof Error ? err.message : "写入失败";
  }
}

onMounted(() => {
  void refresh().catch((err) => {
    error.value = err instanceof Error ? err.message : "加载失败";
  });
});
</script>

<template>
  <div class="mx-auto max-w-3xl space-y-4 p-4 md:p-6">
    <header>
      <h1 class="text-xl font-semibold">知识库</h1>
      <p class="text-sm text-muted-foreground">整理本地知识条目，供对话时检索引用。</p>
    </header>

    <div class="flex gap-2">
      <Input v-model="q" placeholder="检索…" @keydown.enter.prevent="refresh" />
      <Button variant="outline" @click="refresh">搜索</Button>
    </div>

    <p v-if="error" class="text-sm text-destructive">{{ error }}</p>

    <ul class="space-y-2">
      <li
        v-for="page in pages"
        :key="page.slug"
        class="rounded-lg border border-border bg-card p-3"
      >
        <p class="font-medium">{{ page.title }}</p>
        <p class="text-xs text-muted-foreground">{{ page.slug }}</p>
        <p class="mt-1 whitespace-pre-wrap text-sm">{{ page.content }}</p>
      </li>
      <li v-if="!pages.length" class="py-10 text-center text-sm text-muted-foreground">
        暂无 Wiki 条目。点击下方创建第一条。
      </li>
    </ul>

    <form class="space-y-2 rounded-lg border border-border bg-card p-3" @submit.prevent="save">
      <h2 class="text-sm font-semibold">新建条目</h2>
      <Input v-model="draft.slug" placeholder="slug，如 购物-周末" />
      <Input v-model="draft.title" placeholder="标题（可选）" />
      <Textarea v-model="draft.content" rows="4" placeholder="正文 Markdown" />
      <Button type="submit">写入</Button>
    </form>
  </div>
</template>
