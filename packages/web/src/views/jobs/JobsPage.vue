<script setup lang="ts">
import { computed, onMounted, reactive, ref } from "vue";
import {
  AlarmClock,
  Calendar,
  CheckCircle2,
  History,
  MessageSquare,
  Pencil,
  Play,
  Plus,
  Signal,
  Trash2,
  XCircle,
} from "lucide-vue-next";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import type { Job, JobSchedule } from "@/dto/sessions";
import { WorkspaceService } from "@/services/workspace";

type ScheduleKind = "once" | "daily" | "weekdays" | "cron";
type DialogMode = "create" | "edit" | "detail";

const jobs = ref<Job[]>([]);
const error = ref<string | null>(null);
const dialogOpen = ref(false);
const dialogMode = ref<DialogMode>("create");
const editingId = ref<string | null>(null);
const busy = ref(false);
const deleteConfirmOpen = ref(false);
const pendingDeleteJob = ref<Job | null>(null);

const form = reactive({
  type: "reminder" as "reminder" | "agent_run",
  title: "",
  text: "",
  scheduleKind: "once" as ScheduleKind,
  delaySec: 60,
  atLocal: "",
  hour: 8,
  minute: 0,
  cronExpr: "0 9 * * 1-5",
  targets: "*online",
  sessionId: "",
  maxRetries: 0,
  retryIntervalSec: 60,
  enabled: true,
  deleteOnSuccess: true,
  linkContext: false,
});

const dialogTitle = computed(() => {
  if (dialogMode.value === "detail") return "任务详情";
  if (dialogMode.value === "edit") return "编辑任务";
  return "新建任务";
});

const detailJob = computed(() =>
  editingId.value ? jobs.value.find((j) => j.id === editingId.value) : undefined,
);

const DOW_LABELS = ["日", "一", "二", "三", "四", "五", "六"] as const;

function parseTargets(raw: string): string[] | undefined {
  const parts = raw
    .split(/[,，\s]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  return parts.length ? parts : undefined;
}

function toDatetimeLocalValue(isoOrDate: string | Date): string {
  const d = typeof isoOrDate === "string" ? new Date(isoOrDate) : isoOrDate;
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function padTime(h: number, m: number): string {
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

function padIndex(i: number): string {
  return String(i + 1).padStart(2, "0");
}

function buildSchedule(): JobSchedule | null {
  if (form.scheduleKind === "cron") {
    const expr = form.cronExpr.trim();
    if (!expr) return null;
    return { kind: "cron", expr };
  }
  if (form.scheduleKind === "once") {
    if (form.atLocal) {
      const at = new Date(form.atLocal).toISOString();
      if (Number.isNaN(Date.parse(at))) return null;
      return { kind: "once", at };
    }
    return {
      kind: "once",
      at: new Date(Date.now() + Math.max(1, form.delaySec) * 1000).toISOString(),
    };
  }
  const h = form.hour;
  const m = form.minute;
  if (!Number.isInteger(h) || h < 0 || h > 23) return null;
  if (!Number.isInteger(m) || m < 0 || m > 59) return null;
  return { kind: form.scheduleKind, hour: h, minute: m };
}

function expandDowField(field: string): number[] {
  const out: number[] = [];
  for (const part of field.split(",")) {
    const range = part.trim().match(/^(\d+)(?:-(\d+))?$/);
    if (!range) continue;
    const start = Number(range[1]);
    const end = range[2] ? Number(range[2]) : start;
    for (let d = start; d <= end; d += 1) {
      if (d >= 0 && d <= 7) out.push(d === 7 ? 0 : d);
    }
  }
  return [...new Set(out)].sort((a, b) => a - b);
}

function formatDowList(days: number[]): string {
  if (!days.length) return "";
  if (days.length === 7) return "每天";
  if (days.length === 5 && [1, 2, 3, 4, 5].every((d) => days.includes(d))) {
    return "周一、二、三、四、五";
  }
  return days.map((d) => `周${DOW_LABELS[d] ?? d}`).join("、");
}

function describeCron(expr: string): string {
  const parts = expr.trim().split(/\s+/);
  if (parts.length < 5) return "";
  const [minute = "*", hour = "*", , , dow] = parts;
  const bits: string[] = [];
  if (/^\d+$/.test(minute)) bits.push(`第${minute}分钟`);
  else if (minute !== "*") bits.push(`分 ${minute}`);
  if (/^\d+$/.test(hour)) bits.push(`${hour}点`);
  else if (hour !== "*") bits.push(`时 ${hour}`);
  if (dow && dow !== "*") bits.push(formatDowList(expandDowField(dow)));
  else if (parts[2] === "*" && parts[3] === "*") bits.push("每天");
  return bits.join(" ");
}

function formatSchedule(job: Job): string {
  const s = job.schedule;
  if (!s) return job.nextRunAt;
  if (s.kind === "once") return `一次 · ${job.nextRunAt}`;
  if (s.kind === "daily") return `每天 ${padTime(s.hour, s.minute)}`;
  if (s.kind === "weekdays") return `工作日 ${padTime(s.hour, s.minute)}`;
  if (s.kind === "weekly") {
    const days = formatDowList(s.dow.map((d) => (d === 7 ? 0 : d)));
    return `${days || "每周"} ${padTime(s.hour, s.minute)}`;
  }
  if (s.kind === "cron") {
    const hint = describeCron(s.expr);
    return hint ? `${s.expr} ${hint}` : `cron ${s.expr}`;
  }
  return job.nextRunAt;
}

function formatRelative(iso?: string, mode: "past" | "future" = "past"): string {
  if (!iso) return "—";
  const t = Date.parse(iso);
  if (Number.isNaN(t)) return "—";
  const diffMs = mode === "past" ? Date.now() - t : t - Date.now();
  const abs = Math.abs(diffMs);
  const sec = Math.round(abs / 1000);
  const min = Math.round(sec / 60);
  const hour = Math.round(min / 60);
  const day = Math.round(hour / 24);
  let label: string;
  if (sec < 60) label = "刚刚";
  else if (min < 60) label = `${min} 分钟`;
  else if (hour < 48) label = `${hour} 小时`;
  else label = `${day} 天`;
  if (label === "刚刚") return mode === "past" ? "刚刚" : "即将";
  return mode === "past" ? `${label}前` : `${label}后`;
}

function isJobEnabled(job: Job): boolean {
  return job.enabled ?? true;
}

function enabledLabel(job: Job): string {
  return isJobEnabled(job) ? "已启用" : "已停用";
}

function lastStatusLabel(status?: string): string {
  if (status === "ok") return "成功";
  if (status === "error") return "失败";
  if (status === "running") return "执行中";
  if (status === "retrying") return "重试中";
  return status || "未执行";
}

function successRate(job: Job): string | null {
  const runs = job.runCount ?? 0;
  if (runs <= 0) return null;
  const ok = Math.max(0, runs - (job.errorCount ?? 0));
  return `${Math.round((ok / runs) * 100)}%`;
}

function isOnceJob(job: Job): boolean {
  return job.schedule?.kind === "once";
}

function resetForm() {
  form.type = "reminder";
  form.title = "";
  form.text = "";
  form.scheduleKind = "once";
  form.delaySec = 60;
  form.atLocal = toDatetimeLocalValue(new Date(Date.now() + 60_000));
  form.hour = 8;
  form.minute = 0;
  form.cronExpr = "0 9 * * 1-5";
  form.targets = "*online";
  form.sessionId = "";
  form.maxRetries = 0;
  form.retryIntervalSec = 60;
  form.enabled = true;
  form.deleteOnSuccess = true;
  form.linkContext = false;
}

function fillFormFromJob(job: Job) {
  form.type = job.type;
  form.title = job.title;
  form.text = job.text;
  form.targets = job.targets.join(", ");
  form.sessionId = job.sessionId ?? "";
  form.maxRetries = job.maxRetries ?? 0;
  form.retryIntervalSec = job.retryIntervalSec ?? 60;
  form.enabled = job.enabled ?? true;
  form.deleteOnSuccess = job.deleteOnSuccess ?? false;
  form.linkContext = job.linkContext ?? false;
  const s = job.schedule;
  if (s?.kind === "cron") {
    form.scheduleKind = "cron";
    form.cronExpr = s.expr;
  } else if (s?.kind === "daily" || s?.kind === "weekdays") {
    form.scheduleKind = s.kind;
    form.hour = s.hour;
    form.minute = s.minute;
  } else {
    form.scheduleKind = "once";
    form.atLocal =
      toDatetimeLocalValue(s?.kind === "once" ? s.at : job.nextRunAt) ||
      toDatetimeLocalValue(new Date(Date.now() + 60_000));
  }
}

async function refresh() {
  try {
    jobs.value = await WorkspaceService.listJobs();
    error.value = null;
  } catch (err) {
    error.value = err instanceof Error ? err.message : "加载失败";
  }
}

function onScheduleKindChange() {
  if (dialogMode.value !== "create") return;
  form.deleteOnSuccess = form.scheduleKind === "once";
}

function openCreate() {
  dialogMode.value = "create";
  editingId.value = null;
  resetForm();
  dialogOpen.value = true;
}

function openEdit(job: Job) {
  dialogMode.value = "edit";
  editingId.value = job.id;
  fillFormFromJob(job);
  dialogOpen.value = true;
}

function openDetail(job: Job) {
  dialogMode.value = "detail";
  editingId.value = job.id;
  dialogOpen.value = true;
}

async function submitForm() {
  const title = form.title.trim();
  const text = form.text.trim() || title;
  if (!title) {
    error.value = "请填写名称";
    return;
  }
  const schedule = buildSchedule();
  if (!schedule) {
    error.value = "调度参数无效";
    return;
  }
  busy.value = true;
  try {
    const payload = {
      type: form.type,
      title,
      text,
      schedule,
      targets: parseTargets(form.targets),
      sessionId: form.sessionId.trim() || undefined,
      enabled: form.enabled,
      maxRetries: Math.max(0, form.maxRetries),
      retryIntervalSec: Math.max(1, form.retryIntervalSec),
      deleteOnSuccess: form.deleteOnSuccess,
      linkContext: form.linkContext,
    };
    if (dialogMode.value === "edit" && editingId.value) {
      await WorkspaceService.patchJob(editingId.value, payload);
    } else {
      await WorkspaceService.createJob(payload);
    }
    dialogOpen.value = false;
    await refresh();
  } catch (err) {
    error.value = err instanceof Error ? err.message : "保存失败";
  } finally {
    busy.value = false;
  }
}

async function setEnabled(job: Job, enabled: boolean) {
  if ((job.enabled ?? true) === enabled) return;
  try {
    await WorkspaceService.patchJob(job.id, { enabled });
    await refresh();
  } catch (err) {
    error.value = err instanceof Error ? err.message : "启停失败";
  }
}

async function runNow(job: Job) {
  try {
    await WorkspaceService.runJob(job.id);
    await refresh();
  } catch (err) {
    error.value = err instanceof Error ? err.message : "执行失败";
  }
}

function askDeleteJob(job: Job) {
  pendingDeleteJob.value = job;
  deleteConfirmOpen.value = true;
}

async function confirmDeleteJob() {
  const job = pendingDeleteJob.value;
  if (!job) return;
  try {
    await WorkspaceService.deleteJob(job.id);
    if (editingId.value === job.id) dialogOpen.value = false;
    deleteConfirmOpen.value = false;
    pendingDeleteJob.value = null;
    await refresh();
  } catch (err) {
    error.value = err instanceof Error ? err.message : "删除失败";
  }
}

onMounted(() => {
  resetForm();
  void refresh();
});
</script>

<template>
  <div class="relative mx-auto min-h-[70vh] max-w-3xl space-y-6 p-4 pb-24 md:p-6">
    <header>
      <h1 class="text-xl font-semibold">定时任务</h1>
      <p class="text-sm text-muted-foreground">
        reminder / agent_run · once / daily / weekdays / cron
      </p>
    </header>

    <p v-if="error" class="text-sm text-destructive">{{ error }}</p>

    <ul class="space-y-4">
      <li
        v-for="(job, index) in jobs"
        :key="job.id"
        class="rounded-xl border border-border bg-card p-4 shadow-sm sm:p-5"
      >
        <div class="flex items-start justify-between gap-3">
          <div class="flex min-w-0 items-center gap-2">
            <span class="shrink-0 text-sm tabular-nums text-muted-foreground/70">
              {{ padIndex(index) }}
            </span>
            <AlarmClock class="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            <h2 class="truncate text-base font-semibold tracking-tight">{{ job.title }}</h2>
          </div>
          <div
            class="flex shrink-0 items-center gap-1.5 text-sm"
            :class="
              isJobEnabled(job)
                ? 'text-emerald-600 dark:text-emerald-400'
                : 'text-muted-foreground'
            "
          >
            <span
              class="size-2 rounded-full"
              :class="isJobEnabled(job) ? 'bg-emerald-500' : 'bg-muted-foreground/50'"
            />
            {{ enabledLabel(job) }}
          </div>
        </div>

        <div class="mt-3 space-y-2 text-sm text-muted-foreground">
          <p class="min-w-0 break-words leading-relaxed">{{ formatSchedule(job) }}</p>
          <p class="flex items-start gap-2">
            <MessageSquare class="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
            <span class="min-w-0 break-words">{{ job.text || "—" }}</span>
          </p>
          <div class="flex flex-wrap items-center gap-x-4 gap-y-1.5">
            <span class="inline-flex items-center gap-1.5">
              <Signal class="size-3.5 shrink-0" aria-hidden="true" />
              {{ job.runCount ?? 0 }}
            </span>
            <span
              class="inline-flex items-center gap-1.5"
              :class="
                job.lastStatus === 'ok'
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : job.lastStatus === 'error'
                    ? 'text-destructive'
                    : ''
              "
            >
              <CheckCircle2
                v-if="job.lastStatus === 'ok'"
                class="size-3.5 shrink-0"
                aria-hidden="true"
              />
              <XCircle
                v-else-if="job.lastStatus === 'error'"
                class="size-3.5 shrink-0"
                aria-hidden="true"
              />
              <Signal v-else class="size-3.5 shrink-0" aria-hidden="true" />
              {{ lastStatusLabel(job.lastStatus) }}
            </span>
            <span v-if="successRate(job)">{{ successRate(job) }}</span>
          </div>
          <div class="flex flex-wrap items-center gap-x-4 gap-y-1.5">
            <span class="inline-flex items-center gap-1.5">
              <History class="size-3.5 shrink-0" aria-hidden="true" />
              {{ formatRelative(job.lastRunAt, "past") }}
            </span>
            <span class="inline-flex items-center gap-1.5">
              <Calendar class="size-3.5 shrink-0" aria-hidden="true" />
              {{ formatRelative(job.nextRunAt, "future") }}
            </span>
          </div>
        </div>

        <div class="mt-4 flex flex-wrap items-center justify-between gap-3">
          <Button size="sm" variant="outline" @click="runNow(job)">
            <Play class="size-3.5" />
            立即执行
          </Button>
          <div class="flex items-center gap-2">
            <Switch
              v-if="!isOnceJob(job)"
              :model-value="isJobEnabled(job)"
              :aria-label="isJobEnabled(job) ? '停用任务' : '启用任务'"
              @update:model-value="(v) => setEnabled(job, Boolean(v))"
            />
            <Button
              size="icon-sm"
              variant="ghost"
              class="text-muted-foreground"
              aria-label="编辑"
              @click="openEdit(job)"
            >
              <Pencil />
            </Button>
            <Button
              size="icon-sm"
              variant="ghost"
              class="text-destructive hover:bg-destructive/10 hover:text-destructive"
              aria-label="删除"
              @click="askDeleteJob(job)"
            >
              <Trash2 />
            </Button>
          </div>
        </div>
      </li>
      <li v-if="!jobs.length" class="text-sm text-muted-foreground">暂无调度任务，点右下角新建</li>
    </ul>

    <Button
      class="fixed bottom-6 right-6 z-20 size-14 rounded-full shadow-lg"
      size="icon"
      aria-label="新建任务"
      @click="openCreate"
    >
      <Plus class="size-6" />
    </Button>

    <Dialog v-model:open="dialogOpen">
      <DialogContent class="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{{ dialogTitle }}</DialogTitle>
          <DialogDescription v-if="dialogMode !== 'detail'">
            名称、调度、文案/prompt、会话、重试与成功后删除。
          </DialogDescription>
        </DialogHeader>

        <div v-if="dialogMode === 'detail' && detailJob" class="space-y-2 text-sm">
          <p><span class="text-muted-foreground">ID</span> {{ detailJob.id }}</p>
          <p><span class="text-muted-foreground">类型</span> {{ detailJob.type }}</p>
          <p><span class="text-muted-foreground">状态</span> {{ detailJob.status }}</p>
          <p><span class="text-muted-foreground">启用</span> {{ detailJob.enabled ?? true }}</p>
          <p><span class="text-muted-foreground">调度</span> {{ formatSchedule(detailJob) }}</p>
          <p><span class="text-muted-foreground">下次</span> {{ detailJob.nextRunAt }}</p>
          <p><span class="text-muted-foreground">文案</span> {{ detailJob.text }}</p>
          <p><span class="text-muted-foreground">目标</span> {{ detailJob.targets.join(", ") }}</p>
          <p><span class="text-muted-foreground">会话</span> {{ detailJob.sessionId || "—" }}</p>
          <p>
            <span class="text-muted-foreground">重试</span>
            {{ detailJob.retryCount ?? 0 }}/{{ detailJob.maxRetries ?? 0 }}
            · 间隔 {{ detailJob.retryIntervalSec ?? 60 }}s
          </p>
          <p>
            <span class="text-muted-foreground">选项</span>
            deleteOnSuccess={{ detailJob.deleteOnSuccess ?? false }} · linkContext={{
              detailJob.linkContext ?? false
            }}
          </p>
          <p>
            <span class="text-muted-foreground">统计</span>
            run={{ detailJob.runCount ?? 0 }} · err={{ detailJob.errorCount ?? 0 }}
          </p>
          <p v-if="detailJob.lastResponse" class="whitespace-pre-wrap break-words">
            <span class="text-muted-foreground">上次输出</span>
            {{ detailJob.lastResponse }}
          </p>
        </div>

        <div v-else class="grid gap-3 py-1">
          <label class="text-xs">
            类型
            <select
              v-model="form.type"
              class="mt-1 flex h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm"
            >
              <option value="reminder">reminder（播报）</option>
              <option value="agent_run">agent_run（跑 Agent）</option>
            </select>
          </label>
          <label class="text-xs">
            名称
            <Input v-model="form.title" class="mt-1" placeholder="任务名称" />
          </label>
          <label class="text-xs">
            {{ form.type === "reminder" ? "播报文案" : "Prompt" }}
            <Textarea v-model="form.text" class="mt-1" rows="3" placeholder="可与名称相同" />
          </label>
          <label class="text-xs">
            调度
            <select
              v-model="form.scheduleKind"
              class="mt-1 flex h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm"
              @change="onScheduleKindChange"
            >
              <option value="once">一次</option>
              <option value="daily">每天</option>
              <option value="weekdays">工作日</option>
              <option value="cron">cron 表达式</option>
            </select>
          </label>
          <div v-if="form.scheduleKind === 'once'" class="grid gap-2 sm:grid-cols-2">
            <label class="text-xs">
              时间
              <Input v-model="form.atLocal" type="datetime-local" class="mt-1" />
            </label>
            <label class="text-xs">
              或延迟秒
              <Input v-model.number="form.delaySec" type="number" min="1" class="mt-1" />
            </label>
          </div>
          <div
            v-else-if="form.scheduleKind === 'daily' || form.scheduleKind === 'weekdays'"
            class="grid gap-2 sm:grid-cols-2"
          >
            <label class="text-xs">
              时
              <Input v-model.number="form.hour" type="number" min="0" max="23" class="mt-1" />
            </label>
            <label class="text-xs">
              分
              <Input v-model.number="form.minute" type="number" min="0" max="59" class="mt-1" />
            </label>
          </div>
          <label v-else class="text-xs">
            cron（分 时 日 月 周）
            <Input v-model="form.cronExpr" class="mt-1" placeholder="0 9 * * 1-5" />
          </label>
          <label class="text-xs">
            目标听筒
            <Input v-model="form.targets" class="mt-1" placeholder="*online 或 clientId" />
          </label>
          <label class="text-xs">
            会话 ID（可选）
            <Input v-model="form.sessionId" class="mt-1" placeholder="sessionId" />
          </label>
          <div class="grid gap-2 sm:grid-cols-2">
            <label class="text-xs">
              失败重试次数
              <Input v-model.number="form.maxRetries" type="number" min="0" max="20" class="mt-1" />
            </label>
            <label class="text-xs">
              重试间隔（秒）
              <Input
                v-model.number="form.retryIntervalSec"
                type="number"
                min="1"
                class="mt-1"
              />
            </label>
          </div>
          <div class="flex flex-col gap-2 text-sm">
            <label class="flex items-center gap-2">
              <input v-model="form.enabled" type="checkbox" class="size-4" />
              启用
            </label>
            <label class="flex items-center gap-2">
              <input v-model="form.deleteOnSuccess" type="checkbox" class="size-4" />
              成功后删除
            </label>
            <label class="flex items-center gap-2">
              <input v-model="form.linkContext" type="checkbox" class="size-4" />
              关联会话上下文（agent_run）
            </label>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" @click="dialogOpen = false">关闭</Button>
          <Button
            v-if="dialogMode !== 'detail'"
            :disabled="busy"
            @click="submitForm"
          >
            {{ busy ? "保存中…" : dialogMode === "edit" ? "保存" : "创建" }}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <Dialog v-model:open="deleteConfirmOpen">
      <DialogContent class="sm:max-w-md" :show-close-button="false">
        <DialogHeader>
          <DialogTitle>确认删除</DialogTitle>
          <DialogDescription>
            将硬删除任务「{{ pendingDeleteJob?.title }}」，此操作不可恢复。
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button
            variant="outline"
            @click="
              deleteConfirmOpen = false;
              pendingDeleteJob = null;
            "
          >
            取消
          </Button>
          <Button variant="destructive" @click="confirmDeleteJob">删除</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
