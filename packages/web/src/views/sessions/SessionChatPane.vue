<script setup lang="ts">
import { computed, onMounted, ref, watch } from "vue";
import { useRouter } from "vue-router";
import { useMediaQuery } from "@vueuse/core";
import {
  ArrowLeft,
  ArrowUp,
  Bot,
  ChevronDown,
  Loader2,
  MessageCircle,
  Plus,
  Settings2,
  X,
} from "lucide-vue-next";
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
import { SessionsService, type ToolTrace } from "@/services/sessions";
import { WorkspaceService } from "@/services/workspace";
import { cn } from "@/lib/utils";

const props = defineProps<{ id: string }>();
const router = useRouter();
const isDesktop = useMediaQuery("(min-width: 768px)");

const session = ref<Session | null>(null);
const draft = ref("");
const streaming = ref(false);
const liveAssistant = ref("");
const liveTools = ref<ToolTrace[]>([]);
const error = ref<string | null>(null);
const attachments = ref<{ name: string; path: string }[]>([]);
const settingsOpen = ref(false);
const customEnabled = ref(false);
const sessionDir = ref("");
const sessionModel = ref("");
const settingsSaving = ref(false);
const fileInput = ref<HTMLInputElement | null>(null);

type PaneMessage = {
  id: string;
  role: "system" | "user" | "assistant" | "event" | "tool";
  content: string;
  createdAt: string;
};

const messages = computed<PaneMessage[]>(() => {
  const base: PaneMessage[] = session.value?.messages ?? [];
  if (!streaming.value || (!liveAssistant.value && !liveTools.value.length)) return base;
  const pending: PaneMessage[] = liveTools.value.map((tool, index) => ({
    id: `tool-${index}`,
    role: "tool" as const,
    content: `${tool.name}: ${tool.output}`,
    createdAt: new Date().toISOString(),
  }));
  if (liveAssistant.value) {
    pending.push({
      id: "streaming",
      role: "assistant",
      content: liveAssistant.value,
      createdAt: new Date().toISOString(),
    });
  }
  return [...base, ...pending];
});

const mode = computed(() => session.value?.mode ?? "agent");

function roleLabel(role: PaneMessage["role"]): string {
  if (role === "user") return "你";
  if (role === "event") return "事件";
  if (role === "tool") return "工具";
  return "小盒";
}
const canSend = computed(
  () =>
    Boolean(session.value) &&
    !streaming.value &&
    Boolean(draft.value.trim() || attachments.value.length),
);
const modeLabel = computed(() => (mode.value === "agent" ? "Agent" : "对话"));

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
  liveTools.value = [];
  draft.value = "";
  attachments.value = [];

  const optimistic = SessionsService.toOptimisticUserMessage(payload);
  session.value = {
    ...session.value,
    messages: [...session.value.messages, optimistic],
  };

  try {
    await SessionsService.sendAndStream(
      session.value.id,
      payload,
      (token) => {
        liveAssistant.value += token;
      },
      (tool) => {
        liveTools.value.push(tool);
      },
    );
    session.value = await SessionsService.get(session.value.id);
  } catch (err) {
    error.value = err instanceof Error ? err.message : "发送失败";
  } finally {
    liveAssistant.value = "";
    liveTools.value = [];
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
    <header class="material-chrome sticky top-0 z-10 flex items-center gap-2 px-3 py-2">
      <Button
        v-if="!isDesktop"
        variant="ghost"
        size="icon"
        @click="router.push({ name: 'sessions' })"
      >
        <ArrowLeft class="size-4" />
      </Button>
      <div class="min-w-0 flex-1">
        <h2 class="truncate text-sm font-semibold tracking-tight">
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
              msg.role === 'tool' && 'mr-8 bg-muted/60 text-xs text-muted-foreground',
            )
          "
        >
          <header class="mb-1 text-xs text-muted-foreground">
            {{ roleLabel(msg.role) }}
          </header>
          <p class="whitespace-pre-wrap">{{ msg.content }}</p>
        </article>
        <p v-if="!messages.length" class="py-12 text-center text-sm text-muted-foreground">
          先打个招呼，或切换到对话模式闲聊。
        </p>
        <p v-if="error" class="text-sm text-destructive">{{ error }}</p>
      </div>
    </ScrollArea>

    <footer class="p-3 md:px-4 md:pb-4">
      <div class="mx-auto max-w-3xl space-y-2">
        <div v-if="attachments.length" class="flex flex-wrap gap-2 px-1">
          <Badge v-for="file in attachments" :key="file.path" variant="secondary" class="gap-1">
            {{ file.name }}
            <button type="button" class="ml-1" @click="removeAttachment(file.path)">
              <X class="size-3" />
            </button>
          </Badge>
        </div>

        <div
          class="material-chrome rounded-2xl border p-3 shadow-lg ring-1 ring-black/5 dark:ring-white/10"
        >
          <Textarea
            v-model="draft"
            rows="2"
            placeholder="跟小盒说点什么…"
            :disabled="streaming || !session"
            class="min-h-[52px] resize-none border-0 bg-transparent px-1 py-1 shadow-none focus-visible:ring-0 md:text-sm"
            @keydown.meta.enter.prevent="send"
            @keydown.ctrl.enter.prevent="send"
          />

          <div class="mt-2 flex items-center gap-2">
            <input
              ref="fileInput"
              class="hidden"
              type="file"
              multiple
              @change="onPickFiles"
            />
            <Button
              type="button"
              variant="outline"
              size="icon"
              class="size-8 shrink-0 rounded-full"
              :disabled="streaming || !session"
              aria-label="添加附件"
              @click="fileInput?.click()"
            >
              <Plus class="size-4" />
            </Button>

            <Button
              type="button"
              variant="outline"
              size="sm"
              class="h-8 gap-1 rounded-full px-3 text-xs font-normal"
              :disabled="streaming || !session"
              @click="setMode(mode === 'agent' ? 'chat' : 'agent')"
            >
              <Bot v-if="mode === 'agent'" class="size-3.5" />
              <MessageCircle v-else class="size-3.5" />
              {{ modeLabel }}
              <ChevronDown class="size-3.5 opacity-70" />
            </Button>

            <div class="flex-1" />

            <Button
              type="button"
              size="icon"
              class="size-8 shrink-0 rounded-full"
              :disabled="!canSend"
              :aria-label="streaming ? '生成中' : '发送'"
              @click="send"
            >
              <Loader2 v-if="streaming" class="size-4 animate-spin" />
              <ArrowUp v-else class="size-4" />
            </Button>
          </div>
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
