import { WorkspaceApi, type CreateJobInput, type PatchJobInput } from "@/api/workspace";
import type { Job, JobSchedule, NotificationItem, Skill, WikiPage } from "@/dto/sessions";

export const WorkspaceService = {
  async listSkills(): Promise<Skill[]> {
    return (await WorkspaceApi.listSkills()).items;
  },

  async toggleSkill(slug: string, enabled: boolean): Promise<Skill> {
    return WorkspaceApi.setSkillEnabled(slug, enabled);
  },

  async listWiki(q?: string): Promise<WikiPage[]> {
    return (await WorkspaceApi.listWiki(q)).items;
  },

  async writeWiki(input: {
    slug: string;
    title?: string;
    content: string;
  }): Promise<WikiPage> {
    return WorkspaceApi.writeWiki(input);
  },

  async listJobs(): Promise<Job[]> {
    return (await WorkspaceApi.listJobs()).items;
  },

  async createJob(input: CreateJobInput): Promise<Job> {
    return WorkspaceApi.createJob(input);
  },

  async createQuickReminder(
    title: string,
    schedule: JobSchedule,
    targets?: string[],
  ): Promise<Job> {
    return WorkspaceApi.createJob({
      type: "reminder",
      title,
      text: title,
      schedule,
      targets,
    });
  },

  async createAgentRun(input: {
    title: string;
    text: string;
    schedule: JobSchedule;
    targets?: string[];
  }): Promise<Job> {
    return WorkspaceApi.createJob({
      type: "agent_run",
      title: input.title,
      text: input.text,
      schedule: input.schedule,
      targets: input.targets,
    });
  },

  async patchJob(id: string, input: PatchJobInput): Promise<Job> {
    return WorkspaceApi.patchJob(id, input);
  },

  async cancelJob(id: string): Promise<Job> {
    return WorkspaceApi.cancelJob(id);
  },

  async deleteJob(id: string): Promise<Job> {
    return WorkspaceApi.deleteJob(id);
  },

  async runJob(id: string): Promise<Job> {
    return WorkspaceApi.runJob(id);
  },

  async listNotifications(): Promise<NotificationItem[]> {
    return (await WorkspaceApi.listNotifications()).items;
  },

  async uploadFile(file: File): Promise<{ name: string; path: string }> {
    const result = await WorkspaceApi.uploadFile(file);
    return { name: result.name, path: result.path };
  },
};
