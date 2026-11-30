# NAS 无头部署（systemd）

中枢（Hub）与听筒 CLI 可同机或分机。下文以「一台 Linux NAS 同时跑 Hub + `melobox-cli --profile nas`」为例。

## 前置

- Node.js ≥ 18、pnpm
- 仓库已 `pnpm install` 且能 `pnpm --filter @melobox/hub build`（或直接用 `tsx` 跑源码）
- 可选：外接麦克风 / 扬声器；无音频时仍可经 SSE 收 reminder（关 TTS 则不计入 `*online`），TTS 可走 stub  
- 真实听筒：按 `packages/cli/config/nas.example.json` 配置 `voice.*.command` / Piper `model`；`playCommand: ""` 时只写 wav（无声卡验收）。`melobox-cli doctor --profile nas --config …` 会探测二进制是否在 PATH

## 环境变量

复制仓库根 `.env.example` → 部署机 `/etc/melobox/hub.env`（权限 `600`）：

```bash
MELOBOX_BIND=0.0.0.0:8787
MELOBOX_DATA_DIR=/var/lib/melobox/hub
MELOBOX_TIMEZONE=Asia/Shanghai
MELOBOX_WEB_DIST=/opt/melobox/packages/web/dist
MELOBOX_OPENAI_BASE_URL=https://api.openai.com/v1
MELOBOX_OPENAI_API_KEY=
MELOBOX_OPENAI_MODEL=gpt-4o-mini

# 默认关远程；仅反向代理 / Tailscale 暴露时再开
MELOBOX_REMOTE_ACCESS=false
MELOBOX_TOKEN=
```

部署前先构建工作台：`pnpm --filter @melobox/web build`（产物默认 `packages/web/dist`，可用 `MELOBOX_WEB_DIST` 覆盖）。浏览器访问 `http://<hub>:8787/` 即为工作台；`/api/*` 为中枢 API。

开启远程时：`MELOBOX_REMOTE_ACCESS=true` 且设置非空 `MELOBOX_TOKEN`。此后除 `/api/health`、`/api/doctor` 与静态工作台页面外均需 `Authorization: Bearer <token>`。

## Hub unit

`/etc/systemd/system/melobox-hub.service`：

```ini
[Unit]
Description=MeloBox Hub
After=network-online.target
Wants=network-online.target

[Service]
Type=simple
User=melobox
Group=melobox
EnvironmentFile=/etc/melobox/hub.env
WorkingDirectory=/opt/melobox
ExecStart=/usr/bin/pnpm --filter @melobox/hub start
Restart=on-failure
RestartSec=5

[Install]
WantedBy=multi-user.target
```

若尚未配置 `start` 脚本，可改为：

```ini
ExecStart=/usr/bin/pnpm --filter @melobox/hub exec tsx src/index.ts
```

## CLI（听筒）unit

配置文件：`/etc/melobox/nas.json`（可参考 `packages/cli/config/nas.example.json`）。

`/etc/systemd/system/melobox-cli.service`：

```ini
[Unit]
Description=MeloBox CLI (NAS headless)
After=network-online.target melobox-hub.service
Wants=network-online.target
Requires=melobox-hub.service

[Service]
Type=simple
User=melobox
Group=melobox
WorkingDirectory=/opt/melobox
ExecStart=/usr/bin/pnpm --filter @melobox/cli exec tsx src/index.ts daemon \
  --profile nas \
  --config /etc/melobox/nas.json \
  --hub http://127.0.0.1:8787 \
  --control-port 18787
Restart=on-failure
RestartSec=5

[Install]
WantedBy=multi-user.target
```

若 Hub 开启了远程令牌，追加 `--token <MELOBOX_TOKEN>`。

控制口仅绑定本机 `127.0.0.1`，不要对局域网开放。

## 启用

```bash
sudo systemctl daemon-reload
sudo systemctl enable --now melobox-hub melobox-cli
sudo systemctl status melobox-hub melobox-cli
```

## 体检

```bash
# 中枢（任意机器可达 Hub 即可）
curl -s http://127.0.0.1:8787/api/health
curl -s http://127.0.0.1:8787/api/doctor

# 听筒本机：控制口 + 中枢
pnpm --filter @melobox/cli exec tsx src/index.ts doctor \
  --control-port 18787 \
  --hub http://127.0.0.1:8787
```

## 反向代理（可选）

仅当需要从外网访问工作台时配置。推荐 Tailscale 直连，或 Caddy/Nginx 反代到 `8787`，并务必：

1. `MELOBOX_REMOTE_ACCESS=true` + 强 `MELOBOX_TOKEN`
2. TLS 终止在反代层
3. 不要把 CLI 控制口（18787）暴露到公网
