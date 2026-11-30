<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from "vue";
import { useRouter } from "vue-router";
import { Monitor, Moon, Sun } from "lucide-vue-next";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  COLOR_MODE_OPTIONS,
  FONT_SIZE_STEPS,
  THEME_COLOR_PRESETS,
  applyAppearance,
  fontSizeStepIndex,
  loadAppearance,
  normalizeHexColor,
  saveAppearance,
  type AppearanceSettings,
  type ColorMode,
} from "@/lib/appearance";
import { SettingsService } from "@/services/settings";
import { cn } from "@/lib/utils";
import AgentSettingsPanel from "@/views/settings/AgentSettingsPanel.vue";

const props = defineProps<{ tab?: string }>();
const router = useRouter();

const active = ref(props.tab || "client");
const general = ref({ timezone: "Asia/Shanghai", dataDir: "" });
const persona = ref({ name: "小盒", text: "" });
const model = ref({ baseUrl: "", apiKey: "", model: "", routerModel: "", apiKeySuffix: "" });
const appearance = ref<AppearanceSettings>(loadAppearance());
const notice = ref("");
const error = ref<string | null>(null);
const saving = ref(false);

const isServerTab = computed(() => active.value !== "client" && active.value !== "agents");
const fontStepIndex = computed(() => fontSizeStepIndex(appearance.value.fontSize));

const colorModeMeta: Record<ColorMode, { icon: typeof Moon }> = {
  dark: { icon: Moon },
  light: { icon: Sun },
  system: { icon: Monitor },
};

watch(
  () => props.tab,
  (t) => {
    active.value = t || "client";
  },
);

function onTab(v: string | number) {
  const tab = String(v);
  active.value = tab;
  void router.replace({ name: "settings", params: { tab } });
}

function persistAppearance(partial: Partial<AppearanceSettings>) {
  appearance.value = saveAppearance(partial);
  applyAppearance(appearance.value);
  notice.value = "客户端设置已应用";
}

function setColorMode(mode: ColorMode) {
  persistAppearance({ colorMode: mode });
}

function setFontSize(size: number) {
  persistAppearance({ fontSize: size });
}

function setPrimaryColor(hex: string) {
  persistAppearance({ primaryColor: normalizeHexColor(hex) });
}

function onSystemThemeChange() {
  if (appearance.value.colorMode === "system") {
    applyAppearance(appearance.value);
  }
}

let media: MediaQueryList | null = null;

async function load() {
  error.value = null;
  try {
    const s = await SettingsService.get();
    general.value = { timezone: s.timezone, dataDir: s.dataDir };
    persona.value = { name: s.persona.name, text: s.persona.text };
    model.value = {
      baseUrl: s.openai.baseUrl,
      model: s.openai.model,
      routerModel: s.openai.routerModel ?? "",
      apiKey: "",
      apiKeySuffix: s.openai.apiKeySuffix ?? "",
    };
  } catch (err) {
    error.value = err instanceof Error ? err.message : "加载设置失败";
  }
}

async function save() {
  saving.value = true;
  error.value = null;
  try {
    const openai: { baseUrl?: string; apiKey?: string; model?: string; routerModel?: string } = {
      baseUrl: model.value.baseUrl,
      model: model.value.model,
      routerModel: model.value.routerModel.trim(),
    };
    if (model.value.apiKey.trim()) openai.apiKey = model.value.apiKey.trim();
    const s = await SettingsService.save({
      timezone: general.value.timezone,
      openai,
      persona: { name: persona.value.name, text: persona.value.text },
    });
    model.value.apiKey = "";
    model.value.routerModel = s.openai.routerModel ?? "";
    model.value.apiKeySuffix = s.openai.apiKeySuffix ?? "";
    notice.value = "已保存并热更新";
  } catch (err) {
    error.value = err instanceof Error ? err.message : "保存失败";
  } finally {
    saving.value = false;
  }
}

onMounted(() => {
  appearance.value = loadAppearance();
  applyAppearance(appearance.value);
  media = window.matchMedia("(prefers-color-scheme: dark)");
  media.addEventListener("change", onSystemThemeChange);
  void load();
});

onUnmounted(() => {
  media?.removeEventListener("change", onSystemThemeChange);
});
</script>

<template>
  <div class="mx-auto max-w-2xl space-y-4 p-4 md:p-6">
    <header>
      <h1 class="text-xl font-semibold">设置</h1>
      <p class="text-sm text-muted-foreground">客户端外观本地生效。通用、性格、模型点保存后热更新。Agent 在本页单独保存。</p>
    </header>

    <Tabs :model-value="active" @update:model-value="onTab">
      <TabsList>
        <TabsTrigger value="client">客户端</TabsTrigger>
        <TabsTrigger value="general">通用</TabsTrigger>
        <TabsTrigger value="persona">性格</TabsTrigger>
        <TabsTrigger value="agents">Agent</TabsTrigger>
        <TabsTrigger value="model">模型</TabsTrigger>
      </TabsList>

      <TabsContent value="client" class="space-y-6 pt-3">
        <section class="space-y-2">
          <div class="flex items-center justify-between gap-2">
            <p class="text-sm font-medium">字号</p>
            <p class="text-xs tabular-nums text-muted-foreground">{{ appearance.fontSize }}px</p>
          </div>
          <div class="rounded-xl border border-border bg-card px-3 py-3 sm:px-4">
            <div class="flex items-center gap-3">
              <span
                class="select-none text-xs leading-none text-muted-foreground"
                aria-hidden="true"
                >Aa</span
              >
              <div
                class="relative flex h-14 flex-1 touch-manipulation items-center"
                role="radiogroup"
                aria-label="字号"
              >
                <div
                  class="pointer-events-none absolute inset-x-[12.5%] top-1/2 h-px -translate-y-1/2 bg-border"
                  aria-hidden="true"
                />
                <div class="relative z-10 flex h-full w-full">
                  <button
                    v-for="(step, i) in FONT_SIZE_STEPS"
                    :key="step"
                    type="button"
                    role="radio"
                    class="flex h-full min-h-14 flex-1 items-center justify-center"
                    :aria-label="`${step}px`"
                    :aria-checked="fontStepIndex === i"
                    @click="setFontSize(step)"
                  >
                    <span
                      :class="
                        cn(
                          'rounded-full transition-all',
                          fontStepIndex === i
                            ? 'size-4 bg-primary shadow-sm ring-2 ring-primary/25'
                            : 'size-3 bg-muted-foreground/40 active:scale-110 active:bg-muted-foreground/70',
                        )
                      "
                    />
                  </button>
                </div>
              </div>
              <span
                class="select-none text-base leading-none text-muted-foreground sm:text-lg"
                aria-hidden="true"
                >Aa</span
              >
            </div>
          </div>
        </section>

        <section class="space-y-2">
          <p class="text-sm font-medium">颜色</p>
          <div class="grid grid-cols-3 gap-2">
            <Button
              v-for="opt in COLOR_MODE_OPTIONS"
              :key="opt.value"
              type="button"
              variant="outline"
              class="h-11 gap-2 rounded-lg"
              :class="
                cn(
                  appearance.colorMode === opt.value &&
                    'border-primary text-primary ring-1 ring-primary/30',
                )
              "
              @click="setColorMode(opt.value)"
            >
              <component :is="colorModeMeta[opt.value].icon" class="size-4 shrink-0" />
              {{ opt.label }}
            </Button>
          </div>
        </section>

        <section class="space-y-2">
          <p class="text-sm font-medium">主题颜色</p>
          <div class="flex flex-wrap gap-3">
            <button
              v-for="preset in THEME_COLOR_PRESETS"
              :key="preset.id"
              type="button"
              :title="preset.label"
              :aria-label="preset.label"
              :aria-pressed="appearance.primaryColor === preset.color"
              :class="
                cn(
                  'size-8 rounded-full transition-shadow',
                  appearance.primaryColor === preset.color
                    ? 'ring-2 ring-primary ring-offset-2 ring-offset-background'
                    : 'hover:ring-2 hover:ring-border hover:ring-offset-2 hover:ring-offset-background',
                )
              "
              :style="{ backgroundColor: preset.color }"
              @click="setPrimaryColor(preset.color)"
            />
          </div>
        </section>
      </TabsContent>

      <TabsContent value="general" class="space-y-3 pt-3">
        <label class="block space-y-1 text-sm">
          <span>时区</span>
          <Input v-model="general.timezone" />
        </label>
        <p class="text-xs text-muted-foreground">数据目录：{{ general.dataDir || "—" }}</p>
      </TabsContent>

      <TabsContent value="persona" class="space-y-3 pt-3">
        <label class="block space-y-1 text-sm">
          <span>名称</span>
          <Input v-model="persona.name" />
        </label>
        <label class="block space-y-1 text-sm">
          <span>人设</span>
          <Textarea v-model="persona.text" rows="6" placeholder="默认助手性格描述" />
        </label>
        <p class="text-xs text-muted-foreground">这里只改默认 Agent 的名称和人设。性格和技能在 Agent 页。</p>
      </TabsContent>

      <TabsContent value="agents" class="pt-3">
        <AgentSettingsPanel />
      </TabsContent>

      <TabsContent value="model" class="space-y-3 pt-3">
        <label class="block space-y-1 text-sm">
          <span>Base URL</span>
          <Input v-model="model.baseUrl" />
        </label>
        <label class="block space-y-1 text-sm">
          <span>API Key</span>
          <Input
            v-model="model.apiKey"
            type="password"
            :placeholder="
              model.apiKeySuffix ? `已配置 …${model.apiKeySuffix}，留空则不修改` : '未配置'
            "
          />
        </label>
        <label class="block space-y-1 text-sm">
          <span>对话模型</span>
          <Input v-model="model.model" />
        </label>
        <label class="block space-y-1 text-sm">
          <span>路由小模型</span>
          <Input v-model="model.routerModel" placeholder="留空则规则未命中时进入默认 Agent" />
        </label>
        <p class="text-xs text-muted-foreground">
          与对话模型分开。关键词和别名都未命中时，才用这个模型选择 Agent。
        </p>
      </TabsContent>
    </Tabs>

    <div v-if="isServerTab" class="flex flex-wrap items-center gap-3">
      <Button :disabled="saving" @click="save">{{ saving ? "保存中…" : "保存" }}</Button>
      <p v-if="notice" class="text-xs text-muted-foreground">{{ notice }}</p>
      <p v-if="error" class="text-sm text-destructive">{{ error }}</p>
    </div>
    <div v-else class="flex flex-wrap items-center gap-3">
      <p v-if="notice" class="text-xs text-muted-foreground">{{ notice }}</p>
    </div>
  </div>
</template>
