<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { Agent, Personality, Skill } from "@/dto/sessions";
import { AgentsService } from "@/services/agents";
import { PersonalitiesService } from "@/services/personalities";
import { WorkspaceService } from "@/services/workspace";

const agents = ref<Agent[]>([]);
const personalities = ref<Personality[]>([]);
const defaultId = ref("");
const skills = ref<Skill[]>([]);
const editingId = ref<string | null>(null);
const name = ref("");
const persona = ref("");
const personalityId = ref("gentle");
const customPersonality = ref("");
const keywords = ref("");
const aliases = ref("");
const model = ref("");
const selectedSkills = ref<string[]>([]);
const error = ref<string | null>(null);
const notice = ref("");
const saving = ref(false);
const selectedPersonality = computed(() =>
  personalities.value.find((item) => item.id === personalityId.value),
);

function splitList(raw: string): string[] {
  return raw
    .split(/[,，]/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function resetForm() {
  editingId.value = null;
  name.value = "";
  persona.value = "";
  personalityId.value = "gentle";
  customPersonality.value = "";
  keywords.value = "";
  aliases.value = "";
  model.value = "";
  selectedSkills.value = [];
  notice.value = "";
  error.value = null;
}

function personalityLabel(agent: Agent): string {
  if (agent.personalityId === "custom") return "自定义";
  return personalities.value.find((item) => item.id === agent.personalityId)?.name ?? agent.personalityId;
}

function edit(agent: Agent) {
  editingId.value = agent.id;
  name.value = agent.name;
  persona.value = agent.persona;
  personalityId.value = agent.personalityId;
  customPersonality.value = agent.customPersonality ?? "";
  keywords.value = agent.keywords.join("，");
  aliases.value = agent.aliases.join("，");
  model.value = agent.model ?? "";
  selectedSkills.value = [...agent.skills];
  notice.value = "";
  error.value = null;
}

function toggleSkill(slug: string) {
  selectedSkills.value = selectedSkills.value.includes(slug)
    ? selectedSkills.value.filter((item) => item !== slug)
    : [...selectedSkills.value, slug];
}

async function refresh() {
  const [list, skillItems, personalityItems] = await Promise.all([
    AgentsService.list(),
    WorkspaceService.listSkills(),
    PersonalitiesService.list(),
  ]);
  agents.value = list.items;
  defaultId.value = list.defaultAgentId;
  skills.value = skillItems;
  personalities.value = personalityItems;
}

async function saveAgent() {
  saving.value = true;
  error.value = null;
  notice.value = "";
  const trimmedName = name.value.trim();
  const trimmedPersona = persona.value.trim();
  if (!trimmedName || !trimmedPersona) {
    error.value = "名称和人设不能为空";
    saving.value = false;
    return;
  }
  const body = {
    name: trimmedName,
    persona: trimmedPersona,
    personalityId: personalityId.value,
    customPersonality: customPersonality.value.trim(),
    keywords: splitList(keywords.value),
    aliases: splitList(aliases.value),
    skills: [...selectedSkills.value],
    model: model.value.trim(),
  };
  try {
    if (editingId.value) {
      await AgentsService.update(editingId.value, body);
      notice.value = "已保存";
    } else {
      const created = await AgentsService.create(body);
      editingId.value = created.id;
      notice.value = "已创建";
    }
    await refresh();
  } catch (err) {
    error.value = err instanceof Error ? err.message : "保存失败";
  } finally {
    saving.value = false;
  }
}

async function makeDefault(id: string) {
  error.value = null;
  try {
    defaultId.value = await AgentsService.setDefault(id);
    notice.value = "已设为默认";
  } catch (err) {
    error.value = err instanceof Error ? err.message : "设置失败";
  }
}

onMounted(() => {
  void refresh().catch((err) => {
    error.value = err instanceof Error ? err.message : "加载失败";
  });
});
</script>

<template>
  <div class="space-y-4">
    <p class="text-sm text-muted-foreground">
      创建或编辑 Agent，并勾选它能用的技能。只绑笔记时不能调用提醒任务。
    </p>
    <p v-if="error" class="text-sm text-destructive">{{ error }}</p>
    <ul class="space-y-2">
      <li
        v-for="agent in agents"
        :key="agent.id"
        class="rounded-lg border border-border bg-card p-3"
      >
        <div class="flex items-start justify-between gap-2">
          <button type="button" class="min-w-0 text-left" @click="edit(agent)">
            <p class="font-medium">
              {{ agent.name }}
              <span v-if="agent.id === defaultId" class="text-xs text-muted-foreground">默认</span>
            </p>
            <p class="text-xs text-muted-foreground">{{ agent.id }}</p>
            <p class="mt-1 text-xs text-muted-foreground">
              {{ personalityLabel(agent) }}
              ·
              {{ agent.skills.length ? agent.skills.join("、") : "未绑定技能" }}
            </p>
          </button>
          <Button
            v-if="agent.id !== defaultId"
            size="sm"
            variant="outline"
            type="button"
            @click="makeDefault(agent.id)"
          >
            设为默认
          </Button>
        </div>
      </li>
    </ul>

    <form class="space-y-3" @submit.prevent="saveAgent">
      <p class="text-sm font-medium">{{ editingId ? `编辑 ${editingId}` : "新建 Agent" }}</p>
      <label class="block space-y-1 text-sm">
        <span>名称</span>
        <Input v-model="name" />
      </label>
      <label class="block space-y-1 text-sm">
        <span>人设</span>
        <Textarea v-model="persona" rows="4" />
      </label>
      <label class="block space-y-1 text-sm">
        <span>性格</span>
        <select
          v-model="personalityId"
          class="border-input bg-transparent h-9 w-full rounded-md border px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-3"
        >
          <option v-for="item in personalities" :key="item.id" :value="item.id">
            {{ item.name }}
          </option>
          <option value="custom">自定义</option>
        </select>
        <p v-if="selectedPersonality" class="text-xs text-muted-foreground">
          {{ selectedPersonality.description }}
        </p>
      </label>
      <label v-if="personalityId === 'custom'" class="block space-y-1 text-sm">
        <span>自定义性格</span>
        <Textarea v-model="customPersonality" rows="4" placeholder="这段文字会注入系统提示" />
      </label>
      <label class="block space-y-1 text-sm">
        <span>关键词</span>
        <Input v-model="keywords" placeholder="用逗号分隔，例如 笔记，记一下" />
      </label>
      <label class="block space-y-1 text-sm">
        <span>别名</span>
        <Input v-model="aliases" placeholder="用逗号分隔" />
      </label>
      <label class="block space-y-1 text-sm">
        <span>对话模型</span>
        <Input v-model="model" placeholder="留空则用全局模型" />
      </label>
      <fieldset class="space-y-2">
        <legend class="text-sm">技能</legend>
        <label
          v-for="skill in skills"
          :key="skill.slug"
          class="flex items-start gap-2 text-sm"
        >
          <input
            type="checkbox"
            class="mt-1 size-4"
            :checked="selectedSkills.includes(skill.slug)"
            @change="toggleSkill(skill.slug)"
          />
          <span>
            <span class="font-medium">{{ skill.name }}</span>
            <span class="block text-xs text-muted-foreground">{{ skill.description }}</span>
          </span>
        </label>
        <p v-if="!skills.length" class="text-xs text-muted-foreground">技能库为空</p>
      </fieldset>
      <div class="flex flex-wrap items-center gap-2">
        <Button type="submit" :disabled="saving">{{ saving ? "保存中…" : editingId ? "保存" : "创建" }}</Button>
        <Button v-if="editingId" type="button" variant="outline" @click="resetForm">新建</Button>
        <p v-if="notice" class="text-xs text-muted-foreground">{{ notice }}</p>
      </div>
    </form>
  </div>
</template>
