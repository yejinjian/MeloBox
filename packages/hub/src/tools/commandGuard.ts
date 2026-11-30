/**
 * 危险 shell 命令守卫（T-02）。
 * 不做完整沙箱模拟，只拦截明显破坏性 / 出站管道执行模式。
 */
const BLOCKED: readonly { re: RegExp; reason: string }[] = [
  { re: /\brm\s+(-[a-zA-Z]*f[a-zA-Z]*\s+)?\/\b/, reason: "禁止删除根路径" },
  { re: /\brm\s+-rf\s+[\/~]/, reason: "禁止 rm -rf 系统路径" },
  { re: /\bmkfs\b/, reason: "禁止格式化磁盘" },
  { re: /\bdd\s+.*\bif=/, reason: "禁止 dd 写盘" },
  { re: /:\(\)\s*\{\s*:\|:\s*&?\s*\}\s*;?/, reason: "禁止 fork bomb" },
  { re: /\bsudo\b/, reason: "禁止 sudo" },
  { re: /\b(shutdown|reboot|halt|poweroff)\b/, reason: "禁止关机重启" },
  { re: /\bchmod\s+(-R\s+)?777\s+\//, reason: "禁止 chmod 777 根路径" },
  { re: /\bchown\s+.*\s+\//, reason: "禁止 chown 根路径" },
  { re: /\b(curl|wget)\b[^|;]*\|\s*(ba)?sh\b/, reason: "禁止 curl|sh / wget|sh" },
  { re: /\b(curl|wget)\b[^|;]*\|\s*python(3)?\b/, reason: "禁止管道执行解释器" },
  { re: />\s*\/dev\/sd[a-z]/, reason: "禁止写入块设备" },
  { re: /\bnc\s+-[el]/, reason: "禁止 netcat 反弹" },
  { re: /\bperl\s+-e\b.*socket/, reason: "禁止 perl 反弹壳" },
];

export function assertSafeShellCommand(command: string): string {
  const trimmed = command.trim();
  if (!trimmed) throw new Error("命令为空");
  if (trimmed.length > 4_000) throw new Error("命令过长");
  // 空字节 / 控制字符
  if (/[\0\r]/.test(trimmed)) throw new Error("命令含非法控制字符");

  const compact = trimmed.replace(/\s+/g, " ");
  for (const rule of BLOCKED) {
    if (rule.re.test(compact)) {
      throw new Error(`危险命令被拒绝：${rule.reason}`);
    }
  }
  return trimmed;
}
