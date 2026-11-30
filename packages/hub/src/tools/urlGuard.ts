import { isIP } from "node:net";

/** 拒绝非 http(s)、凭据内嵌、以及明显的内网/本机目标。 */
export function assertSafeOutboundUrl(raw: string): URL {
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    throw new Error(`非法 URL: ${raw}`);
  }

  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new Error(`不允许的 URL 协议: ${url.protocol}`);
  }
  if (url.username || url.password) {
    throw new Error("URL 不得包含用户名或密码");
  }

  const host = url.hostname.toLowerCase();
  if (
    host === "localhost" ||
    host === "127.0.0.1" ||
    host === "::1" ||
    host === "0.0.0.0" ||
    host.endsWith(".localhost") ||
    host.endsWith(".local")
  ) {
    throw new Error(`禁止访问本机地址: ${host}`);
  }

  const ipVersion = isIP(host);
  if (ipVersion === 4 && isPrivateV4(host)) {
    throw new Error(`禁止访问内网地址: ${host}`);
  }
  if (ipVersion === 6 && isPrivateV6(host)) {
    throw new Error(`禁止访问内网地址: ${host}`);
  }

  return url;
}

function isPrivateV4(host: string): boolean {
  const parts = host.split(".").map((p) => Number(p));
  if (parts.length !== 4 || parts.some((n) => Number.isNaN(n))) return false;
  const a = parts[0]!;
  const b = parts[1]!;
  if (a === 10) return true;
  if (a === 127) return true;
  if (a === 0) return true;
  if (a === 169 && b === 254) return true;
  if (a === 172 && b >= 16 && b <= 31) return true;
  if (a === 192 && b === 168) return true;
  return false;
}

function isPrivateV6(host: string): boolean {
  const normalized = host.toLowerCase();
  return (
    normalized === "::1" ||
    normalized.startsWith("fc") ||
    normalized.startsWith("fd") ||
    normalized.startsWith("fe80:")
  );
}
