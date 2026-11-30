import { mkdirSync } from "node:fs";
import path from "node:path";
import type { HubConfig } from "./config.js";
import { createSchedulerStore, type SchedulerStore } from "./scheduler/store.js";
import { seedBuiltinSkills } from "./skills/seed.js";
import { createSkillsStore, type SkillsStore } from "./skills/store.js";
import { createWikiStore, type WikiStore } from "./wiki/store.js";

export interface HubWorkspace {
  dataDir: string;
  workspaceDir: string;
  skills: SkillsStore;
  wiki: WikiStore;
  scheduler: SchedulerStore;
}

export function openWorkspace(config: HubConfig, opts?: { seedDir?: string }): HubWorkspace {
  const dataDir = path.resolve(config.dataDir);
  const workspaceDir = path.join(dataDir, "workspace");
  mkdirSync(path.join(workspaceDir, "skills"), { recursive: true });
  mkdirSync(path.join(workspaceDir, "wiki"), { recursive: true });
  mkdirSync(path.join(workspaceDir, "uploads"), { recursive: true });

  const result = seedBuiltinSkills({
    workspaceDir,
    seedDir: opts?.seedDir,
  });
  if (result.seeded.length) {
    console.log(`[skills] seeded: ${result.seeded.join(", ")}`);
  }

  return {
    dataDir,
    workspaceDir,
    skills: createSkillsStore({ workspaceDir }),
    wiki: createWikiStore({ workspaceDir }),
    scheduler: createSchedulerStore({ timeZone: config.timezone, dataDir }),
  };
}
