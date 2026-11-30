import {
  JobListSchema,
  JobSchema,
  NotificationListSchema,
  SkillListSchema,
  SkillSchema,
  UploadResultSchema,
  WikiListSchema,
  WikiPageSchema,
  type Job,
  type JobSchedule,
  type NotificationItem,
  type Skill,
  type UploadResult,
  type WikiPage,
} from "@/dto/sessions";
import { deleteJson, getJson, patchJson, postFormData, postJson } from "@/lib/http";
import { ApiPaths } from "@/paths";

export type CreateJobInput = {
  type: "reminder" | "agent_run";
  title: string;
  text: string;
  schedule: JobSchedule;
  targets?: string[];
  agentId?: string;
  sessionId?: string;
  injectToSession?: boolean;
  enabled?: boolean;
  maxRetries?: number;
  retryIntervalSec?: number;
  deleteOnSuccess?: boolean;
  linkContext?: boolean;
};

export type PatchJobInput = {
  title?: string;
  text?: string;
  schedule?: JobSchedule;
  targets?: string[];
  agentId?: string;
  sessionId?: string;
  injectToSession?: boolean;
  enabled?: boolean;
  maxRetries?: number;
  retryIntervalSec?: number;
  deleteOnSuccess?: boolean;
  linkContext?: boolean;
  status?: "active" | "cancelled";
};

export const WorkspaceApi = {
  listSkills() {
    return getJson(ApiPaths.skills, SkillListSchema);
  },

  setSkillEnabled(slug: string, enabled: boolean): Promise<Skill> {
    return patchJson(ApiPaths.skill(slug), { enabled }, SkillSchema);
  },

  listWiki(q?: string) {
    const path = q ? `${ApiPaths.wiki}?q=${encodeURIComponent(q)}` : ApiPaths.wiki;
    return getJson(path, WikiListSchema);
  },

  writeWiki(input: { slug: string; title?: string; content: string }): Promise<WikiPage> {
    return postJson(ApiPaths.wiki, input, WikiPageSchema);
  },

  listJobs() {
    return getJson(ApiPaths.jobs, JobListSchema);
  },

  createJob(input: CreateJobInput): Promise<Job> {
    return postJson(ApiPaths.jobs, input, JobSchema);
  },

  patchJob(id: string, input: PatchJobInput): Promise<Job> {
    return patchJson(ApiPaths.job(id), input, JobSchema);
  },

  cancelJob(id: string): Promise<Job> {
    return postJson(ApiPaths.jobCancel(id), {}, JobSchema);
  },

  deleteJob(id: string): Promise<Job> {
    return deleteJson(ApiPaths.job(id), JobSchema);
  },

  runJob(id: string): Promise<Job> {
    return postJson(ApiPaths.jobRun(id), {}, JobSchema);
  },

  listNotifications(): Promise<{ items: NotificationItem[] }> {
    return getJson(ApiPaths.notifications, NotificationListSchema);
  },

  uploadFile(file: File): Promise<UploadResult> {
    const form = new FormData();
    form.append("file", file, file.name);
    return postFormData(ApiPaths.uploads, form, UploadResultSchema);
  },
};
