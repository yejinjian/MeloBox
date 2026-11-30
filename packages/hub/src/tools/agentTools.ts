import type { SchedulerStore } from "../scheduler/store.js";
import type { WikiStore } from "../wiki/store.js";
import { echoTool } from "./echo.js";
import { createFileTools } from "./fileTools.js";
import { createJobTools } from "./jobTools.js";
import { createShellTools } from "./shellTools.js";
import type { ToolDefinition } from "./types.js";
import { createWeatherTools } from "./weatherTools.js";
import { createWebFetchTool } from "./webFetch.js";
import { createWikiTools } from "./wikiToolDefs.js";

export function buildAgentTools(input: {
  workspaceDir: string;
  wiki: WikiStore;
  scheduler?: SchedulerStore;
  fetchImpl?: typeof fetch;
  weatherUrl?: string;
}): ToolDefinition[] {
  const tools: ToolDefinition[] = [
    echoTool,
    ...createWikiTools(input.wiki),
    ...createFileTools(input.workspaceDir),
    ...createShellTools(input.workspaceDir),
    createWebFetchTool({ fetchImpl: input.fetchImpl }),
    ...createWeatherTools({ fetchImpl: input.fetchImpl, weatherUrl: input.weatherUrl }),
  ];
  if (input.scheduler) {
    tools.push(...createJobTools(input.scheduler));
  }
  return tools;
}
