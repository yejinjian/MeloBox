<script setup lang="ts">
import { computed, onMounted, ref, watch } from "vue";
import { useRouter } from "vue-router";
import { useMediaQuery } from "@vueuse/core";
import { ArrowLeft, Bot, MessageCircle, Paperclip, Send, Settings2, X } from "lucide-vue-next";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import type { Session, SessionMode } from "@/dto/sessions";
import { SessionsService } from "@/services/sessions";
import { WorkspaceService } from "@/services/workspace";
import { cn } from "@/lib/utils";

const props = defineProps<{ id: string }>();
const router = useRouter();
const isDesktop = useMediaQuery("(min-width: 768px)");

const session = ref<Session | null>(null);
const draft = ref("");
const streaming = ref(false);
const liveAssistant = ref("");
const error = ref<string | null>(null);
const attachments = ref<{ name: string; path: string }[]>([]);
const settingsOpen = ref(false);
const customEnabled = ref(false);
const sessionDir = ref("");
const sessionModel = ref("");
const settingsSaving = ref(false);

const messages = computed(() => {
  const base = session.value?.messages ?? [];
  if (!liveAssistant.value) return base;
  return [
    ...base,
    {
      id: "streaming",
      role: "assistant" as const,
      content: liveAssistant.value,
      createdAt: new Date().toISOString(),
    },
  ];
});

const mode = computed(() => session.value?.mode ?? "agent");

async function load() {
  error.value = null;
  try {
    session.value = await SessionsService.get(props.id);
    customEnabled.value = Boolean(session.value.useCustomConfig);
    sessionModel.value = session.value.model ?? "";
    sessionDir.value = session.value.workspaceSubdir ?? "";
  } catch (err) {
    error.value = err instanceof Error ? err.message : "加载会话失败";
  }
}

async function setMode(next: SessionMode) {
  if (!session.value || session.value.mode === next || streaming.value) return;
  try {
    session.value = await SessionsService.switchMode(session.value.id, next);
  } catch (err) {
    error.value = err instanceof Error ? err.message : "切换模式失败";
  }
}

async function onPickFiles(ev: Event) {
  const input = ev.target as HTMLInputElement;
  const files = input.files;
  if (!files?.length) return;
  try {
    for (const file of Array.from(files)) {
      const uploaded = await WorkspaceService.uploadFile(file);
      attachments.value.push(uploaded);
    }
  } catch (err) {
    error.value = err instanceof Error ? err.message : "上传失败";
  } finally {
    input.value = "";
  }
}

function removeAttachment(path: string) {
  attachments.value = attachments.value.filter((a) => a.path !== path);
}

async function send() {
  const content = draft.value.trim();
  if ((!content && !attachments.value.length) || !session.value || streaming.value) return;

  const pathHints = attachments.value.map((a) => `附件：${a.path}`).join("\n");
  const payload = [content, pathHints].filter(Boolean).join("\n\n");

  error.value = null;
  streaming.value = true;
  liveAssistant.value = "";
  draft.value = "";
  attachments.value = [];

  const optimistic = SessionsService.toOptimisticUserMessage(payload);
  session.value = {
    ...session.value,
    messages: [...session.value.messages, optimistic],
  };

  try {
    await SessionsService.sendAndStream(session.value.id, payload, (token) => {
      liveAssistant.value += token;
    });
    session.value = await SessionsService.get(session.value.id);
  } catch (err) {
    error.value = err instanceof Error ? err.message : "发送失败";
  } finally {
    liveAssistant.value = "";
    streaming.value = false;
  }
}

async function saveSessionSettings() {
  if (!session.value) return;
  settingsSaving.value = true;
  try {
    session.value = await SessionsService.patchSession(session.value.id, {
      useCustomConfig: customEnabled.value,
      model: sessionModel.value,
      workspaceSubdir: sessionDir.value,
    });
    settingsOpen.value = false;
  } catch (err) {
    error.value = err instanceof Error ? err.message : "保存会话配置失败";
  } finally {
    settingsSaving.value = false;
  }
}

watch(
  () => props.id,
  () => {
    void load();
  },
);

onMounted(() => {
  void load();
});
</script>

<template>
  <div class="flex h-full flex-col">
    <header class="flex items-center gap-2 border-b border-border px-3 py-2">
      <Button
        v-if="!isDesktop"
        variant="ghost"
        size="icon"
        @click="router.push({ name: 'sessions' })"
      >
        <ArrowLeft class="size-4" />
      </Button>
      <div class="min-w-0 flex-1">
        <h2 class="truncate text-sm font-semibold">
          {{ session?.title || "会话" }}
        </h2>
        <p class="truncate text-xs text-muted-foreground">
          {{ session ? `Agent ${session.agentId}` : "加载中…" }}
        </p>
      </div>
      <Button variant="ghost" size="icon" @click="settingsOpen = true">
        <Settings2 class="size-4" />
      </Button>
    </header>

    <ScrollArea class="flex-1 px-3 py-3">
      <div class="mx-auto flex max-w-3xl flex-col gap-3">
        <article
          v-for="msg in messages"
          :key="msg.id"
          :class="
            cn(
              'rounded-xl border border-border px-3 py-2 text-sm',
              msg.role === 'user' && 'ml-8 bg-primary/10',
              msg.role === 'assistant' && 'mr-8 bg-card',
              msg.role === 'event' && 'bg-muted text-muted-foreground',
            )
          "
        >
          <header class="mb-1 text-xs text-muted-foreground">
            {{ msg.role === "user" ? "你" : msg.role === "event" ? "事件" : "小盒" }}
          </header>
          <p class="whitespace-pre-wrap">{{ msg.content }}</p>
        </article>
        <p v-if="!messages.length" class="py-12 text-center text-sm text-muted-foreground">
          先打个招呼，或切换到对话模式闲聊。
        </p>
        <p v-if="error" class="text-sm text-destructive">{{ error }}</p>
      </div>
    </ScrollArea>

    <footer class="border-t border-border bg-card/80 p-3 backdrop-blur">
      <div class="mx-auto max-w-3xl space-y-2">
        <div v-if="attachments.length" class="flex flex-wrap gap-2">
          <Badge v-for="file in attachments" :key="file.path" variant="secondary" class="gap-1">
            {{ file.name }}
            <button type="button" class="ml-1" @click="removeAttachment(file.path)">
              <X class="size-3" />
            </button>
          </Badge>
        </div>
        <Textarea
          v-model="draft"
          rows="3"
          placeholder="跟小盒说点什么…"
          :disabled="streaming || !session"
          @keydown.meta.enter.prevent="send"
          @keydown.ctrl.enter.prevent="send"
        />
        <div class="flex flex-wrap items-center gap-2">
          <label class="inline-flex cursor-pointer items-center gap-1 rounded-md border border-input bg-background px-3 py-1.5 text-sm hover:bg-accent">
            <Paperclip class="size-4" />
            文件
            <input class="hidden" type="file" multiple @change="onPickFiles" />
          </label>
          <div class="inline-flex rounded-lg border border-border p-0.5">
            <Button
              type="button"
              size="sm"
              :variant="mode === 'agent' ? 'secondary' : 'ghost'"
              @click="setMode('agent')"
            >
              <Bot class="size-4" />
              Agent
            </Button>
            <Button
              type="button"
              size="sm"
              :variant="mode === 'chat' ? 'secondary' : 'ghost'"
              @click="setMode('chat')"
            >
              <MessageCircle class="size-4" />
              对话
            </Button>
          </div>
          <div class="flex-1" />
          <Button
            type="button"
            size="sm"
            :disabled="streaming || !session || (!draft.trim() && !attachments.length)"
            @click="send"
          >
            <Send class="size-4" />
            {{ streaming ? "生成中…" : "发送" }}
          </Button>
        </div>
      </div>
    </footer>

    <Dialog v-model:open="settingsOpen">
      <DialogContent>
        <DialogHeader>
          <DialogTitle>会话配置</DialogTitle>
          <DialogDescription>只对当前会话生效；不勾选则用全局默认。</DialogDescription>
        </DialogHeader>
        <div class="space-y-4 py-2">
          <label class="flex items-center justify-between gap-3 text-sm">
            <span>使用自定义配置</span>
            <input v-model="customEnabled" type="checkbox" class="size-4" />
          </label>
          <div class="space-y-2" :class="{ 'opacity-50': !customEnabled }">
            <label class="text-sm font-medium">会话工作目录</label>
            <Input
              v-model="sessionDir"
              :disabled="!customEnabled"
              placeholder="相对工作区子目录，可留空"
            />
            <label class="text-sm font-medium">本会话模型</label>
            <Input
              v-model="sessionModel"
              :disabled="!customEnabled"
              placeholder="如 gpt-4o-mini"
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="settingsOpen = false">取消</Button>
          <Button :disabled="settingsSaving" @click="saveSessionSettings">
            {{ settingsSaving ? "保存中…" : "保存" }}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
