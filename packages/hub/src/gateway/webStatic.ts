import { existsSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import type { Hono } from "hono";

const MIME: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".json": "application/json",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".map": "application/json",
  ".txt": "text/plain; charset=utf-8",
};

function contentType(filePath: string): string {
  return MIME[path.extname(filePath).toLowerCase()] ?? "application/octet-stream";
}

export function webDistReady(webDistDir: string | undefined): boolean {
  if (!webDistDir) return false;
  try {
    return existsSync(path.join(webDistDir, "index.html"));
  } catch {
    return false;
  }
}

/**
 * 挂载工作台静态资源（支持绝对路径）。仅应在全部 /api 路由之后调用。
 * 未找到实体文件时回落 index.html（SPA）。
 */
export function mountWebStatic(
  app: Hono,
  webDistDir: string | undefined,
): boolean {
  if (!webDistReady(webDistDir)) return false;
  const root = path.resolve(webDistDir!);

  app.get("*", (c) => {
    const pathname = new URL(c.req.url).pathname;
    if (pathname.startsWith("/api")) {
      return c.json({ error: { code: "not_found", message: "接口不存在" } }, 404);
    }

    const decoded = decodeURIComponent(pathname);
    const relative =
      decoded === "/" ? "index.html" : decoded.replace(/^\/+/, "");
    let candidate = path.resolve(root, relative);

    // 防目录穿越
    if (!candidate.startsWith(root + path.sep) && candidate !== root) {
      return c.text("Forbidden", 403);
    }

    if (!existsSync(candidate) || statSync(candidate).isDirectory()) {
      // 带扩展名的缺失资源不 SPA 回落，避免把 404.js 伪装成 HTML
      if (path.extname(relative)) {
        return c.text("Not Found", 404);
      }
      candidate = path.join(root, "index.html");
    }

    const body = readFileSync(candidate);
    return c.body(body, 200, {
      "Content-Type": contentType(candidate),
      "Cache-Control":
        path.extname(candidate) === ".html" ? "no-cache" : "public, max-age=3600",
    });
  });

  return true;
}
