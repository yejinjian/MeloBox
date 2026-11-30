import { describe, expect, it } from "vitest";
import { loadConfig } from "../../src/config.js";
import { buildHubDoctorReport } from "../../src/doctor/report.js";
import { createTestWorkspace } from "../helpers/workspace.js";

describe("buildHubDoctorReport", () => {
  it("passes on default LAN workspace", () => {
    const { config, workspace } = createTestWorkspace();
    const report = buildHubDoctorReport(config, workspace);
    expect(report.ok).toBe(true);
    expect(report.checks.find((c) => c.id === "remoteAccess")?.detail).toContain("disabled");
  });

  it("fails remoteAccess when enabled without token", () => {
    const { dataDir, workspace } = createTestWorkspace();
    const config = loadConfig({
      MELOBOX_DATA_DIR: dataDir,
      MELOBOX_REMOTE_ACCESS: "true",
    });
    const report = buildHubDoctorReport(config, workspace);
    expect(report.ok).toBe(false);
    expect(report.checks.find((c) => c.id === "remoteAccess")?.ok).toBe(false);
  });
});
