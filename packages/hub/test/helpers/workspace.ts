import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadConfig } from "../../src/config.js";
import { openDatabase } from "../../src/db/open.js";
import { openWorkspace } from "../../src/workspace.js";

const seedDir = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../../../skills",
);

/** 只打开 melobox.db。会话读写依赖这条连接，不需要完整工作区时用它。 */
export function openTestDatabase(): string {
  const dataDir = mkdtempSync(path.join(tmpdir(), "melobox-hub-"));
  openDatabase(dataDir);
  return dataDir;
}

export function createTestWorkspace() {
  const dataDir = mkdtempSync(path.join(tmpdir(), "melobox-hub-"));
  const config = loadConfig({
    MELOBOX_DATA_DIR: dataDir,
  });
  const workspace = openWorkspace(config, { seedDir });
  openDatabase(dataDir);
  return { config, workspace, dataDir, seedDir };
}
