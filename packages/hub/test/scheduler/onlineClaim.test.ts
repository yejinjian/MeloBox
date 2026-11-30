import { describe, expect, it } from "vitest";
import { createSchedulerStore } from "../../src/scheduler/store.js";

describe("offline *online delivery fan-out", () => {
  it("lets a second client claim a clone without monopolizing the orphan", () => {
    const scheduler = createSchedulerStore({
      timeZone: "Asia/Shanghai",
      retryWindowMs: 60_000,
    });
    const job = scheduler.createJob({
      type: "reminder",
      title: "补投",
      text: "响铃",
      schedule: { kind: "once", at: new Date(Date.now() - 1000).toISOString() },
    });
    scheduler.enqueueDeliveries(job, job.text, new Date());

    scheduler.touchPresence({ clientId: "cli-a", ttsEnabled: true });
    const first = scheduler.pullPending("cli-a");
    expect(first).toHaveLength(1);
    expect(first[0]?.clientId).toBe("cli-a");

    scheduler.touchPresence({ clientId: "cli-b", ttsEnabled: true });
    const second = scheduler.pullPending("cli-b");
    expect(second).toHaveLength(1);
    expect(second[0]?.clientId).toBe("cli-b");
    expect(second[0]?.id).not.toBe(first[0]?.id);

    const orphans = scheduler.listDeliveries().filter((d) => d.clientId === "*online");
    expect(orphans).toHaveLength(1);
    expect(orphans[0]?.status).toBe("pending");
  });
});
