import path from "node:path";

/** 将用户相对路径限制在 workspace 内；越界抛错。 */
export function resolveWorkspacePath(workspaceDir: string, userPath: string): string {
  const root = path.resolve(workspaceDir);
  const resolved = path.resolve(root, userPath);
  const rel = path.relative(root, resolved);
  if (rel.startsWith("..") || path.isAbsolute(rel)) {
    throw new Error(`路径越出工作区沙箱: ${userPath}`);
  }
  return resolved;
}

export function assertSafeWorkspacePath(workspaceDir: string, userPath: string): void {
  resolveWorkspacePath(workspaceDir, userPath);
}
