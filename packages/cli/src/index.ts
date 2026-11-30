#!/usr/bin/env node
import { resolveCliConfig } from "./config.js";
import { createControlClient } from "./control/client.js";
import { parseArgs, printHelp } from "./cliArgs.js";
import { createDaemonRuntime } from "./daemon/runtime.js";
import { runCliDoctor } from "./doctor/runDoctor.js";
import { runJobsCommand } from "./jobs/runJobs.js";

async function main(): Promise<void> {
  const command = parseArgs(process.argv);

  if (command.name === "help") {
    printHelp();
    return;
  }

  if (command.name === "jobs") {
    await runJobsCommand(command);
    return;
  }

  if (command.name === "daemon") {
    const config = resolveCliConfig(command);
    const runtime = createDaemonRuntime(config);
    await runtime.start();

    const stop = async () => {
      await runtime.stop();
      process.exit(0);
    };
    process.on("SIGINT", () => void stop());
    process.on("SIGTERM", () => void stop());
    return;
  }

  if (command.name === "doctor") {
    const config =
      command.configPath || command.profile
        ? resolveCliConfig({
            profile: command.profile ?? "desktop",
            hub: command.hub,
            token: command.token,
            controlPort: command.controlPort,
            configPath: command.configPath,
          })
        : undefined;
    const report = await runCliDoctor({
      controlPort: command.controlPort,
      hubUrl: command.hub,
      token: command.token,
      config,
    });
    console.log(JSON.stringify(report, null, 2));
    if (!report.ok) process.exitCode = 1;
    return;
  }

  const control = createControlClient(command.controlPort);

  if (command.name === "say") {
    await control.say(command.text);
    console.log("ok");
    return;
  }

  if (command.name === "utterance") {
    const result = await control.utterance(command.text);
    console.log(result.reply);
  }
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
