import { afterEach, describe, expect, it, vi } from "vitest";
import { WorkspaceApi } from "@/api/workspace";
import { WorkspaceService } from "@/services/workspace";

vi.mock("@/api/workspace", () => ({
  WorkspaceApi: {
    listSkills: vi.fn(),
    setSkillEnabled: vi.fn(),
    listWiki: vi.fn(),
    writeWiki: vi.fn(),
    listJobs: vi.fn(),
    createJob: vi.fn(),
    patchJob: vi.fn(),
    cancelJob: vi.fn(),
    deleteJob: vi.fn(),
    runJob: vi.fn(),
    listNotifications: vi.fn(),
  },
}));

describe("WorkspaceService", () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  it("maps skill list", async () => {
    vi.mocked(WorkspaceApi.listSkills).mockResolvedValue({
      items: [
        {
          slug: "family-notes",
          name: "family-notes",
          description: "笔记",
          always: true,
          enabled: true,
          body: "",
          path: "/x",
        },
      ],
    });
    const items = await WorkspaceService.listSkills();
    expect(items[0]?.slug).toBe("family-notes");
  });

  it("creates quick reminder with once schedule", async () => {
    vi.mocked(WorkspaceApi.createJob).mockResolvedValue({
      id: "j1",
      type: "reminder",
      title: "开会",
      text: "开会",
      nextRunAt: new Date().toISOString(),
      status: "active",
      targets: ["*online"],
    });
    const at = new Date(Date.now() + 5_000).toISOString();
    const job = await WorkspaceService.createQuickReminder("开会", {
      kind: "once",
      at,
    });
    expect(job.id).toBe("j1");
    expect(WorkspaceApi.createJob).toHaveBeenCalledWith(
      expect.objectContaining({
        type: "reminder",
        title: "开会",
        text: "开会",
        schedule: { kind: "once", at },
      }),
    );
  });

  it("maps jobs and notifications", async () => {
    vi.mocked(WorkspaceApi.listJobs).mockResolvedValue({
      items: [
        {
          id: "j1",
          type: "reminder",
          title: "开会",
          text: "开会",
          nextRunAt: "2026-01-01T00:00:00.000Z",
          status: "active",
          targets: ["*online"],
        },
      ],
    });
    vi.mocked(WorkspaceApi.listNotifications).mockResolvedValue({
      items: [
        {
          id: "n1",
          jobId: "j1",
          kind: "reminder",
          title: "开会",
          body: "已投递",
          status: "pending",
          createdAt: "2026-01-01T00:00:00.000Z",
        },
      ],
    });
    expect((await WorkspaceService.listJobs())[0]?.id).toBe("j1");
    expect((await WorkspaceService.listNotifications())[0]?.id).toBe("n1");
  });
});
