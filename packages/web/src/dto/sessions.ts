import { z } from "zod";

export const SessionModeSchema = z.enum(["agent", "chat"]);
export type SessionMode = z.infer<typeof SessionModeSchema>;

export const ChatMessageSchema = z.object({
  id: z.string(),
  role: z.enum(["system", "user", "assistant", "event"]),
  content: z.string(),
  createdAt: z.string(),
});
export type ChatMessage = z.infer<typeof ChatMessageSchema>;

export const SessionSchema = z.object({
  id: z.string(),
  agentId: z.string(),
  mode: SessionModeSchema,
  title: z.string(),
  messages: z.array(ChatMessageSchema),
  createdAt: z.string(),
  updatedAt: z.string(),
  useCustomConfig: z.boolean().optional(),
  model: z.string().optional(),
  workspaceSubdir: z.string().optional(),
});
export type Session = z.infer<typeof SessionSchema>;

export const SettingsSchema = z.object({
  timezone: z.string(),
  dataDir: z.string(),
  openai: z.object({
    baseUrl: z.string(),
    model: z.string(),
    routerModel: z.string().optional(),
    apiKeyConfigured: z.boolean(),
    apiKeySuffix: z.string().optional(),
  }),
  persona: z.object({
    agentId: z.string(),
    name: z.string(),
    text: z.string(),
  }),
});
export type Settings = z.infer<typeof SettingsSchema>;

export const AgentSchema = z.object({
  id: z.string(),
  name: z.string(),
  persona: z.string(),
  keywords: z.array(z.string()),
  aliases: z.array(z.string()),
  skills: z.array(z.string()),
  personalityId: z.string(),
  customPersonality: z.string().optional(),
  model: z.string().optional(),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type Agent = z.infer<typeof AgentSchema>;

export const PersonalitySchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string(),
  traits: z.array(z.string()),
  speakingStyle: z.string(),
  isBuiltin: z.boolean(),
  isActive: z.boolean(),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type Personality = z.infer<typeof PersonalitySchema>;

export const PersonalityListSchema = z.object({
  items: z.array(PersonalitySchema),
});

export const AgentListSchema = z.object({
  defaultAgentId: z.string(),
  items: z.array(AgentSchema),
});

export const AgentDefaultSchema = z.object({
  defaultAgentId: z.string(),
});

export const SessionSummarySchema = z.object({
  id: z.string(),
  agentId: z.string(),
  mode: SessionModeSchema,
  title: z.string(),
  createdAt: z.string(),
  updatedAt: z.string(),
  messageCount: z.number(),
});
export type SessionSummary = z.infer<typeof SessionSummarySchema>;

export const SessionListSchema = z.object({
  items: z.array(SessionSummarySchema),
});

export const HealthSchema = z.object({
  ok: z.boolean(),
  service: z.string(),
  llmConfigured: z.boolean(),
  model: z.string(),
  defaultAgentId: z.string().optional(),
  skills: z.number().optional(),
  wikiPages: z.number().optional(),
  remoteAccess: z.boolean().optional(),
  authRequired: z.boolean().optional(),
  timezone: z.string().optional(),
  webDist: z.boolean().optional(),
});
export type Health = z.infer<typeof HealthSchema>;

export const JobScheduleSchema = z.union([
  z.object({ kind: z.literal("once"), at: z.string() }),
  z.object({
    kind: z.literal("daily"),
    hour: z.number(),
    minute: z.number(),
  }),
  z.object({
    kind: z.literal("weekdays"),
    hour: z.number(),
    minute: z.number(),
  }),
  z.object({
    kind: z.literal("weekly"),
    dow: z.array(z.number()),
    hour: z.number(),
    minute: z.number(),
  }),
  z.object({ kind: z.literal("cron"), expr: z.string() }),
]);
export type JobSchedule = z.infer<typeof JobScheduleSchema>;

export const JobSchema = z.object({
  id: z.string(),
  type: z.enum(["reminder", "agent_run"]),
  title: z.string(),
  text: z.string(),
  nextRunAt: z.string(),
  status: z.string(),
  targets: z.array(z.string()),
  schedule: JobScheduleSchema.optional(),
  enabled: z.boolean().optional(),
  maxRetries: z.number().optional(),
  retryIntervalSec: z.number().optional(),
  retryCount: z.number().optional(),
  deleteOnSuccess: z.boolean().optional(),
  linkContext: z.boolean().optional(),
  sessionId: z.string().optional(),
  agentId: z.string().optional(),
  lastStatus: z.string().optional(),
  lastError: z.string().optional(),
  lastResponse: z.string().optional(),
  lastRunAt: z.string().optional(),
  runCount: z.number().optional(),
  errorCount: z.number().optional(),
});
export type Job = z.infer<typeof JobSchema>;

export const JobListSchema = z.object({
  items: z.array(JobSchema),
});

export const NotificationSchema = z.object({
  id: z.string(),
  jobId: z.string(),
  kind: z.string(),
  title: z.string(),
  body: z.string(),
  status: z.string(),
  createdAt: z.string(),
});
export type NotificationItem = z.infer<typeof NotificationSchema>;

export const NotificationListSchema = z.object({
  items: z.array(NotificationSchema),
});

export const UploadResultSchema = z.object({
  name: z.string(),
  path: z.string(),
  size: z.number(),
});
export type UploadResult = z.infer<typeof UploadResultSchema>;

export const SkillSchema = z.object({
  slug: z.string(),
  name: z.string(),
  description: z.string(),
  version: z.string().optional(),
  always: z.boolean(),
  enabled: z.boolean(),
  body: z.string(),
  path: z.string(),
});
export type Skill = z.infer<typeof SkillSchema>;

export const SkillListSchema = z.object({
  items: z.array(SkillSchema),
});

export const WikiPageSchema = z.object({
  slug: z.string(),
  title: z.string(),
  content: z.string(),
  updatedAt: z.string(),
});
export type WikiPage = z.infer<typeof WikiPageSchema>;

export const WikiListSchema = z.object({
  items: z.array(WikiPageSchema),
});


export const UsageSummarySchema = z.object({
  calls: z.number(),
  promptChars: z.number(),
  completionChars: z.number(),
});

export const UsageResponseSchema = z.object({
  summary: UsageSummarySchema,
  items: z.array(z.unknown()),
});
export type UsageResponse = z.infer<typeof UsageResponseSchema>;
