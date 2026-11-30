import { describe, expect, it } from "vitest";
import { parseArgs } from "../src/cliArgs.js";

describe("parseArgs", () => {
  it("parses daemon with required profile", () => {
    const cmd = parseArgs([
      "node",
      "melobox-cli",
      "daemon",
      "--profile",
      "nas",
      "--hub",
      "http://127.0.0.1:8787",
      "--control-port",
      "19001",
    ]);
    expect(cmd).toEqual({
      name: "daemon",
      profile: "nas",
      hub: "http://127.0.0.1:8787",
      token: undefined,
      controlPort: 19001,
      configPath: undefined,
    });
  });

  it("parses say text before flags", () => {
    const cmd = parseArgs(["node", "melobox-cli", "say", "你好", "--control-port", "18787"]);
    expect(cmd).toEqual({ name: "say", text: "你好", controlPort: 18787 });
  });

  it("parses doctor with hub and token", () => {
    const cmd = parseArgs([
      "node",
      "melobox-cli",
      "doctor",
      "--hub",
      "http://127.0.0.1:8787",
      "--token",
      "abc",
      "--control-port",
      "19001",
    ]);
    expect(cmd).toEqual({
      name: "doctor",
      hub: "http://127.0.0.1:8787",
      token: "abc",
      controlPort: 19001,
      profile: undefined,
      configPath: undefined,
    });
  });

  it("parses jobs create with cron", () => {
    const cmd = parseArgs([
      "node",
      "melobox-cli",
      "jobs",
      "create",
      "--type",
      "reminder",
      "--title",
      "开会",
      "--text",
      "该开会了",
      "--cron",
      "0 9 * * 1-5",
      "--hub",
      "http://127.0.0.1:8787",
      "--delete-on-success",
    ]);
    expect(cmd.name).toBe("jobs");
    if (cmd.name !== "jobs") return;
    expect(cmd.action).toBe("create");
    expect(cmd.type).toBe("reminder");
    expect(cmd.title).toBe("开会");
    expect(cmd.cron).toBe("0 9 * * 1-5");
    expect(cmd.deleteOnSuccess).toBe(true);
  });
});
