<div align="center">

# JadeAI

**AI 驱动的简历与求职工作台**

拖拽编辑、AI 优化、版本历史、模拟面试、多格式导出，一站式完成简历制作与求职准备。

> **本项目是 fork** — 原始项目：[**LingyiChen-AI/JadeAI**](https://github.com/LingyiChen-AI/JadeAI)（原作者 Lingyi Chen 等）。
> 本仓库由 [build-workbench](https://github.com/build-workbench) 组织维护，遵循上游 Apache-2.0 许可。
> 桌面安装包由本仓库的 Release workflow 构建，并发布到 [Releases](https://github.com/build-workbench/JadeAI/releases)；Web 版不预设公共 Docker 镜像，请使用仓库内 Dockerfile 自行构建部署。

[![License](https://img.shields.io/badge/License-Apache%202.0-blue.svg)](LICENSE)
[![Next.js](https://img.shields.io/badge/Next.js-16-black)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-61dafb)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6)](https://www.typescriptlang.org/)

[![GitHub Pages](https://img.shields.io/badge/GitHub%20Pages-Live-222?logo=githubpages)](https://build-workbench.github.io/JadeAI/)


[![Powered by OrcaRouter](https://img.shields.io/badge/Powered_by-OrcaRouter-2563eb)](https://www.orcarouter.ai/)


[更新日志](./changelog/)

</div>

---

> 仓库首页：https://build-workbench.github.io/JadeAI/\
> GitHub Pages 只承载项目主页与说明文档；完整应用需要服务端运行环境来支持 API、认证、数据库和导出能力。

## JadeAI 是什么

JadeAI 是一个面向简历编辑、AI 优化和求职准备的全栈应用。它把传统“文档编辑器 + 模板网站 + AI 工具”的体验整合成一个工作流：

- 在可视化画布里拖拽、编辑、排序简历模块
- 用 AI 生成内容、润色经历、分析 JD、翻译简历、生成求职信
- 在模拟面试里按岗位要求练习，并生成评估报告
- 导出 PDF / DOCX / HTML / TXT / JSON，或生成分享链接

## 最近更新

### v0.7.0 · 面试蓝图（2026-08-26）
- 招聘模块新增「面试蓝图」：按蓝图元数据与校验规则生成题目、两阶段出题编排、按维度值决定题量
- 基于 JD 自动建议考察维度；面试台展示题目分类
- 新增只读的面试记录视图与评价重新生成；候选人对比报告补充链接
- 收紧出题契约：强制 JD 覆盖与蓝图组合约束，评分维度与题型对齐

### v0.6.0 · 面试官侧招聘模块（2026-08-22）
- 岗位/候选人管理、简历上传解析、生成面试题与面试评价接口
- 面试台模式：准备 / 面试台 / 复盘三页，逐题记录答案并优先用于评价
- 候选人档案卡 + 阶段色带进度、岗位概览与候选人横向对比表
- 全站主题色统一；主键迁移为 10 位短 id

## 核心能力

### 简历编辑

- **拖拽式编辑器**：模块、条目与顺序可直接调整
- **行内编辑**：点击任意字段，直接在画布上编辑
- **50 套模板**：覆盖通用、创意、技术、金融、学术等风格
- **主题定制**：颜色、字体、间距、页边距实时预览
- **Markdown 支持**：摘要、经历、项目等文本支持 Markdown 排版
- **撤销 / 重做**：完整编辑历史（最多 50 步）
- **自动保存**：可配置保存间隔（0.3s–5s），支持手动保存
- **多简历管理**：支持创建、复制、重命名、搜索和排序

### Markdown 格式支持

以下简历模块支持 Markdown 语法：

| 模块 | 支持字段 |
|------|---------|
| 个人简介（Summary） | 正文内容 |
| 工作经历 | 描述、亮点（Highlights） |
| 教育背景 | 亮点（Highlights） |
| 项目经历 | 描述、亮点（Highlights） |
| 自定义模块 | 描述 |
| 语言能力 | 描述 |
| GitHub | 描述 |

**支持的语法：**

```
**加粗文字**    → 粗体
`代码文字`      → 行内代码
- 列表项        → 无序列表
```

> 技能、证书、个人信息等字段暂不支持 Markdown。

### AI 求职能力

- **AI 聊天助手**：在编辑器中对话式修改简历
- **AI 生成简历**：根据职位、技能和经历快速生成初稿
- **AI 简历解析**：上传 PDF / 图片自动抽取内容
- **JD 匹配分析**：关键词匹配、ATS 分析与改进建议
- **语法与写作检查**：识别弱表达、语法问题与可优化内容
- **多语言翻译**：跨语言转换并保留技术术语
- **AI 求职信**：结合简历和 JD 生成定制求职信
- **灵活 AI 供应商**：支持 OpenAI、Anthropic 及任意兼容 OpenAI 的 API 端点（例如 [OrcaRouter](https://www.orcarouter.ai/)，一个 Key 即可调用 200+ 模型）；用户在应用内自行配置密钥

### 版本与恢复

- **完整草稿级撤销 / 重做**：覆盖标题、模板、主题、语言和模块内容
- **本地版本历史**：自动保存后保留浏览器本地版本记录
- **历史恢复**：可以从本地版本列表中恢复到先前状态

### 模拟面试

- **基于 JD 的面试模拟**：按岗位描述生成面试流程
- **多角色面试官**：HR、技术、行为、项目深挖、Leader 等
- **自定义面试官**：创建自定义面试官，设定考察维度和风格
- **追问与提示**：根据回答质量动态追问
- **面试控制**：跳过问题、请求提示、标记复习、暂停 / 继续
- **面试报告**：评分、维度分析、建议与导出（支持 PDF 与 Markdown）
- **历史对比**：追踪评分趋势和能力维度变化

### 导出与分享

- **多格式导出**：PDF、智能一页 PDF、DOCX、HTML、TXT、JSON
- **JSON 导入**：可恢复现有简历或创建新简历
- **分享链接**：支持密码保护与访问统计
- **浏览统计**：追踪分享简历的查看次数
- **本地 PDF 渲染依赖**：优先使用系统 Chrome / Chromium。生产环境建议设置 `CHROME_PATH` 指向已安装的浏览器；如确实需要运行时下载 bundled Chromium，必须显式设置 `ALLOW_CHROMIUM_DOWNLOAD=true`。
- **WSL 开发注意**：WSL 下常在 `~/.local/bin` 放置 bash 包装脚本把浏览器命令转发到 Windows `chrome.exe`。此类包装脚本经实测可用于 PDF 导出（Puppeteer 经 WSL interop 直接驱动 Windows Chrome）；若你的环境中浏览器启动阶段挂起，再设置 `CHROME_PATH` 指向 Linux 原生浏览器（如 `chrome-headless-shell`）。
- **PDF 分页引擎**：`fit-one-page` 与 `prevent-blank-page` 现在共用同一个分页策略入口，并可在 `node --import tsx scripts/benchmark-pdf-layout.ts` 中输出分页 telemetry，便于比较不同渲染引擎与压缩效果。

### 简历管理

- **多简历仪表盘**：网格和列表视图、搜索、排序（按日期、名称）
- **JSON 导入创建**：在仪表盘直接通过 JSON 文件创建新简历
- **复制与重命名**：快捷简历管理操作
- **新手引导**：交互式分步引导，帮助新用户快速上手

### 其他

- **双语界面**：完整的中文（zh）和英文（en）界面
- **暗色模式**：浅色、深色、跟随系统三种主题
- **灵活认证**：Google OAuth 或浏览器指纹（零配置即用）
- **本地 SQLite 存储**：零配置的文件型数据库

## 技术栈

| 层 | 技术 |
|---|---|
| 前端 | Next.js 16、React 19、Tailwind CSS 4、shadcn/ui、Radix UI |
| 状态管理 | Zustand |
| AI | Vercel AI SDK v6、OpenAI、Anthropic |
| 数据库 | Drizzle ORM、SQLite / PostgreSQL |
| 认证 | NextAuth.js v5、FingerprintJS |
| 导出 | Puppeteer Core、Chromium、DOCX |
| 国际化 | next-intl |

## 快速开始

### 桌面客户端（macOS / Windows）

桌面客户端把 Next.js 服务与 SQLite 数据都运行在本机，适合个人离线编辑与隐私敏感场景。macOS（Apple Silicon / Intel）与 Windows 安装包由 `.github/workflows/desktop-release.yml` 在打 tag 时构建，并发布到本仓库 [Releases](https://github.com/build-workbench/JadeAI/releases)。

| 平台 | 安装包 |
|---|---|
| macOS（Apple Silicon） | `JadeAI-*-mac-arm64.dmg` |
| macOS（Intel） | `JadeAI-*-mac-x64.dmg` |
| Windows x64 | `JadeAI-*-win-x64-setup.exe` |

当前安装包未使用 Apple Developer ID / Windows 代码签名证书：

- macOS 首次打开可按 Release 说明执行 `xattr -dr com.apple.quarantine /Applications/JadeAI.app`，或在「系统设置 → 隐私与安全性」中选择仍要打开。
- Windows SmartScreen 提示时选择「更多信息 → 仍要运行」。

客户端数据保存在本机用户目录（macOS：`~/Library/Application Support/JadeAI/`；Windows：`%APPDATA%\JadeAI\`）。PDF 导出会优先使用本机已安装的 Chrome、Edge 或 Chromium；没有可用浏览器时，可在导出失败后使用打印回退。AI 功能只有在你配置并触发时才会访问对应模型服务。

桌面端开发命令：

```bash
corepack pnpm install --frozen-lockfile
corepack pnpm dev:desktop
```

首次运行 `dev:desktop` 时 Electron 会先下载桌面运行时。若 GitHub Releases 下载不稳定，可临时使用镜像：

```bash
ELECTRON_MIRROR=https://npmmirror.com/mirrors/electron/ corepack pnpm dev:desktop
```

### Docker（推荐）

> 完整部署设计、配置矩阵、备份恢复与排障见 **[docs/deployment.md](docs/deployment.md)**。

```bash
mkdir -p data
cp .env.example .env.local
# 至少设置 AUTH_SECRET；如需容器内直接启用 AI，设置 OPENAI_API_KEY / ANTHROPIC_API_KEY / GOOGLE_GENERATIVE_AI_API_KEY
docker compose up -d --build
```

也可以使用脚本（行为等价）：

```bash
pnpm docker:run
```

两种方式默认都会：

- 构建 `jadeai-local:latest`（Compose）；脚本会额外打上 `package.json` 版本号 `v<version>`
- 持久化 SQLite 数据（Compose 用 `./data`，脚本用 `jadeai-data` 命名卷）
- **只监听 `127.0.0.1:3003`**，访问 [http://localhost:3003](http://localhost:3003)
- 启动后等待 `/api/ready` 通过；失败时会打印容器日志而不是静默留下一个重启中的容器

> 单用户与指纹模式下应用没有登录门槛。仅在确实需要在局域网/公网暴露时才设置
> `BIND_ADDR=0.0.0.0`，并确保前面有防火墙或反向代理鉴权。

如果你想只构建镜像，不启动容器：

```bash
pnpm docker:build
```

如果你想在发布前做一次完整但可选的容器冒烟检查：

```bash
pnpm docker:smoke
```

该命令会构建镜像、使用临时 Docker volume 启动容器，并检查 `/api/ready` 就绪、SQLite 数据库已创建、Chromium 可执行，以及 A4 与连续长页两种 PDF 导出成功。它不会并入 `pnpm release:check`，因此不会拖慢常规发布检查。

> **AI 配置：** 无需服务端 AI 环境变量。每位用户在应用内的 **设置 > AI** 中自行配置 API Key、Base URL 和模型。还没有模型密钥的话，[OrcaRouter](https://www.orcarouter.ai/) 一个 Key 就能调用 200+ 模型，详见 [AI 模型配置](#ai-模型配置)。

镜像现在基于 Debian slim 构建，而不是 Alpine，这样安装 Chromium 与 CJK / Emoji 字体时不会再依赖 `apk`，能规避部分代理环境下的 TLS / 超时问题。

如果你在中国大陆构建时遇到 `apt-get install chromium fonts-noto-cjk fonts-noto-color-emoji` 下载中断、`unexpected EOF` 或 `Connection failed`，可以显式指定 Debian 镜像源：

```bash
DEBIAN_MIRROR=http://mirrors.tuna.tsinghua.edu.cn/debian \
DEBIAN_SECURITY_MIRROR=http://mirrors.tuna.tsinghua.edu.cn/debian-security \
pnpm docker:build
```

如果你的网络对国际站点“可访问但不稳定”，建议直接在构建时启用代理（脚本已支持透传大小写两套代理变量）：

```bash
HTTP_PROXY=http://127.0.0.1:7890 \
HTTPS_PROXY=http://127.0.0.1:7890 \
NO_PROXY=127.0.0.1,localhost \
pnpm docker:build
```

如果你使用的是本机 SOCKS5 代理（例如 `socks5://127.0.0.1:10808`），可以直接这样传入，脚本会自动改写为容器可访问地址（`host.docker.internal`）并自动注入 `--add-host host.docker.internal:host-gateway`：

```bash
HTTP_PROXY=socks5://127.0.0.1:10808 \
HTTPS_PROXY=socks5://127.0.0.1:10808 \
NO_PROXY=127.0.0.1,localhost \
pnpm docker:build
```

如果仍然会在大包（如 `chromium` / `fonts-noto-cjk`）阶段失败，可临时跳过系统 Chromium 安装，让镜像先构建成功（仅建议排障时使用，不建议作为生产默认方案）：

```bash
INSTALL_CHROMIUM=false \
INSTALL_CJK_FONTS=false \
ALLOW_CHROMIUM_DOWNLOAD=true \
pnpm docker:build
```

以上参数含义：

- `INSTALL_CHROMIUM=false`：跳过 `apt install chromium`
- `INSTALL_CJK_FONTS=false`：跳过 `fonts-noto-cjk`（会影响 CJK PDF 字体完整性）
- `ALLOW_CHROMIUM_DOWNLOAD=true`：运行时允许回退到 bundled Chromium 下载

`docker:run`、`docker:publish`、`docker:smoke` 同样支持 `DEBIAN_MIRROR` / `DEBIAN_SECURITY_MIRROR`、代理变量（`HTTP_PROXY` / `HTTPS_PROXY` / `NO_PROXY` 与小写形式）以及上述 3 个开关；Dockerfile 也内置了更激进的 apt 重试与超时配置。

默认值是 `INSTALL_CHROMIUM=true`、`INSTALL_CJK_FONTS=true`、`ALLOW_CHROMIUM_DOWNLOAD=false`，即默认优先构建期安装系统 Chromium，不依赖运行时首次下载。

如果你想改为宿主机目录持久化数据库：

```bash
DATA_DIR="$(pwd)/jadeai-data" pnpm docker:run
```

> `AUTH_SECRET` 是必填项，可使用 `openssl rand -base64 32` 生成。
>
> 如果你希望容器启动后所有用户都能直接使用 AI，而不是分别在浏览器里填写 Key，请在 `.env.local` 里配置服务端 AI 环境变量，例如：
>
> ```bash
> AI_PROVIDER=openai
> OPENAI_API_KEY=sk-...
> AI_MODEL=gpt-4o
> ```
>
> 也支持 `ANTHROPIC_API_KEY` 与 `GOOGLE_GENERATIVE_AI_API_KEY`；若未设置 `AI_PROVIDER`，应用会自动选择第一个已配置的服务端模型提供商。
>
> 镜像内应用默认以非 root 用户运行；如果你使用 `DATA_DIR=...` 绑定宿主机目录并遇到 SQLite 权限问题，请确保该目录对容器内 uid `1000` 可写。

### Docker Hub 发布与版本号规范

Docker 镜像版本现在统一以 `package.json` 的 `version` 为唯一来源：

- Git tag / Release note / Docker tag 统一使用 `v<version>`，例如 `v0.3.7`
- 发布脚本会同时推送 `v<version>`、`<version>`，稳定版本额外推送 `latest`
- 预发布版本（如 `0.4.0-rc.1`）不会覆盖 `latest`

建议发布流程：

```bash
pnpm version patch --no-git-tag-version
# 然后补一份 changelog/YYYY-MM-DD-vX.Y.Z-release.md

pnpm release:check
docker login
IMAGE_REPOSITORY=<你的 Docker Hub 用户名>/jadeai pnpm docker:publish
```

发布脚本默认使用 `docker buildx` 生成 `linux/amd64,linux/arm64` 多架构镜像；如需先本地演练，可执行：

```bash
PUSH=false PLATFORMS=linux/amd64 IMAGE_REPOSITORY=<你的 Docker Hub 用户名>/jadeai pnpm docker:publish
```

### 数据备份与恢复

SQLite 使用 WAL 模式，运行中直接复制 `jade.db` 可能得到不一致快照。请使用内置备份命令（SQLite online backup API）：

```bash
# 默认读取 ./data/jade.db，写入 ./data/backups，保留最近 14 份
pnpm db:backup

# 自定义路径与保留数量
SQLITE_PATH=/path/to/jade.db BACKUP_DIR=/path/to/backups BACKUP_KEEP=30 pnpm db:backup
```

每条备份都会执行 `PRAGMA integrity_check`，失败时命令以非零退出。恢复步骤：

1. 停止容器或进程；
2. 把备份文件复制为 `jade.db`，并删除同目录的 `jade.db-wal`、`jade.db-shm`；
3. 启动后核对简历数量，必要时运行 `PRAGMA integrity_check`。

> 使用 Docker 命名卷时，建议改用 `DATA_DIR="$(pwd)/jadeai-data" pnpm docker:run`，让数据库落在宿主机目录，便于直接执行 `SQLITE_PATH=... pnpm db:backup`。PostgreSQL 请使用 `pg_dump -Fc`。

### 本地开发

```bash
git clone https://github.com/build-workbench/JadeAI.git
cd JadeAI

pnpm install
cp .env.example .env.local
```

#### 配置环境变量

编辑 `.env.local`：

```bash
# 认证（默认指纹模式，无需额外配置）
AUTH_ENABLED=false
```

> **AI 配置：** 无需服务端环境变量。每位用户在应用内的 **设置 > AI** 中自行配置 API Key、Base URL 和模型。用 [OrcaRouter](https://www.orcarouter.ai/) 一个 Key 调用 200+ 模型的方式见 [AI 模型配置](#ai-模型配置)。

查看 `.env.example` 了解所有可用选项（Google OAuth、自定义 SQLite 路径等）。

#### 初始化数据库并启动

```bash
# 生成并执行迁移

pnpm db:generate
pnpm db:migrate
pnpm dev
```

默认数据库为 SQLite；如需 PostgreSQL，请在 `.env.local` 中设置：

```bash
DB_TYPE=postgresql
DATABASE_URL=postgresql://user:pass@host:5432/jadeai
```

#### 生产模式启动（standalone）

standalone 产物只在 `NEXT_OUTPUT=standalone` 时生成（Dockerfile 已内置该变量），裸机构建需显式开启，`pnpm start`（即 `next start`）也不适用于 standalone 产物：

```bash
NEXT_OUTPUT=standalone pnpm build
PORT=3000 HOSTNAME=0.0.0.0 node .next/standalone/server.js
# 或
pnpm build:standalone
pnpm start:standalone
```

standalone 产物不会自动复制 `public/` 与 `.next/static/`，裸机部署时需自行复制，或直接使用仓库内置的 Docker 镜像。

## 部署视频

在 Bilibili 观看完整部署教程：

[![部署视频](https://i0.hdslb.com/bfs/archive/deployment-preview.jpg)](https://www.bilibili.com/video/BV1h7wQzSEYe/)

> [前往 Bilibili 观看 →](https://www.bilibili.com/video/BV1h7wQzSEYe/)

## AI 模型配置

所有 AI 功能（对话、简历生成、JD 匹配、模拟面试、翻译……）都需要一个 API Key。JadeAI 不在服务端保存密钥——你在应用内的 **设置 > AI** 中填写，密钥只存在浏览器的 localStorage 里。

任何兼容 OpenAI 协议的端点都能用：OpenAI、Anthropic、自建网关，或者模型路由服务。

### 使用 OrcaRouter（一个 Key 调用 200+ 模型）

[OrcaRouter](https://www.orcarouter.ai/) 是一个兼容 OpenAI 协议的 AI 网关：一个 Key 即可调用 200+ 模型（OpenAI、Anthropic、Gemini、DeepSeek、Qwen 等），按供应商原价计费、不加价，并在供应商故障时自动切换。适合不想逐家注册、或者想在 JadeAI 里随时换模型又不用换 Key 的场景。

1. 在 [orcarouter.ai](https://www.orcarouter.ai/) 注册（有免费额度，无需信用卡），创建一个 API Key。
2. 打开 JadeAI 的 **设置 > AI**，填写：

| 配置项 | 填写内容 |
|--------|----------|
| Base URL | `https://api.orcarouter.ai/v1` |
| API Key | 你的 OrcaRouter 密钥（`sk-...`） |
| 模型 | [模型列表](https://www.orcarouter.ai/models)中的任意模型 ID |

3. 保存后即可在编辑器里使用所有 AI 功能。

如果想直连 OpenAI 或 Anthropic，在同一个面板里换成对应的 Base URL、Key 和模型 ID 即可。

## 环境变量

| 变量 | 必填 | 默认值 | 说明 |
|------|------|--------|------|
| `AUTH_SECRET` | 是 | — | 会话加密密钥 |
| `SQLITE_PATH` | 否 | `./data/jade.db` | SQLite 数据库文件路径 |
| `AUTH_ENABLED` | 否 | `false` | 启用 Google OAuth（`true`）或使用指纹模式（`false`） |
| `JADE_SINGLE_USER` | 否 | `false` | 设为 `true` 时切换到单本地用户模式（所有请求映射到 id 为 `local` 的用户，跳过指纹与 NextAuth）。仅建议本机/内网使用，公网需在前面加认证。**不可与 `AUTH_ENABLED=true` 同时设置**：两者冲突时服务会拒绝启动 |
| `JADE_RUNTIME` | 否 | — | 桌面客户端由 Electron 自动设为 `desktop`；身份模式等同 `JADE_SINGLE_USER=true`，并额外强制 SQLite |
| `FEATURE_RECRUIT` | 否 | `true` | 设为 `false` 时隐藏招聘入口并将 `/recruit` 重定向到 dashboard；路由与数据表保留 |
| `JADE_HOME` | 否 | — | 设为 `dashboard` 时访问 `/` 直接进入工作台；默认展示落地页 |
| `GOOGLE_CLIENT_ID` | OAuth 时 | — | Google OAuth 客户端 ID |
| `GOOGLE_CLIENT_SECRET` | OAuth 时 | — | Google OAuth 客户端密钥 |
| `APP_NAME` | 否 | `JadeAI` | 应用显示名称 |
| `DEFAULT_LOCALE` | 否 | `zh` | 默认语言：`zh` 或 `en` |
| `PUBLIC_SITE_URL` | 否 | — | 对外访问地址，用于生成分享链接与元数据；未设置时使用请求自身的 origin。本地/内网部署请留空 |
| `PDF_MAX_CONCURRENT` | 否 | `2` | 每个进程允许的并发 PDF 导出数（1–4）；1 GB 主机建议设为 `1` |
| `PDF_BROWSER_IDLE_MS` | 否 | `600000` | 共享 Chromium 空闲回收时间（毫秒）；调低可更早释放内存 |
| `TRUST_PROXY` | 否 | `false` | 仅当所有请求都经过可信反向代理时设为 `true`，否则忽略 `X-Forwarded-For` 并按单一地址限流 |
| `TRUST_PROXY_HOPS` | 否 | `1` | 可信代理层数；`TRUST_PROXY=true` 时从 `X-Forwarded-For` 右侧取第 N 个地址作为客户端 IP |

> **健康检查：** `/api/health` 是纯存活探针（不访问数据库）；`/api/ready` 会校验数据库连接与 `AUTH_SECRET`，不可用时返回 503。Docker HEALTHCHECK 使用 `/api/ready`。

> **匿名模式与限流：** `AUTH_ENABLED=false`（默认）时，`x-fingerprint` 是客户端可伪造的标识。为防止轮换指纹绕过限流，AI 与简历相关接口改为按客户端地址分桶；未设置 `TRUST_PROXY=true` 时，所有匿名请求共享同一个限流桶。多人部署建议启用 OAuth，或在反向代理后设置 `TRUST_PROXY=true`，让每个真实 IP 独立计数。

## 项目结构

```
src/
├── app/                        # Next.js App Router
│   ├── [locale]/               # 国际化路由 (/zh/..., /en/...)
│   │   ├── dashboard/          # 简历列表与管理
│   │   ├── editor/[id]/        # 简历编辑器
│   │   ├── preview/[id]/       # 全屏预览
│   │   ├── templates/          # 模板画廊与 SEO 详情页
│   │   ├── blog/               # 双语博客
│   │   ├── privacy/            # 隐私政策
│   │   ├── terms/              # 服务条款
│   │   └── share/[token]/      # 公开分享简历查看
│   └── api/
│       ├── ai/                 # AI 接口
│       │   ├── chat/           #   流式对话 + 工具调用
│       │   ├── generate-resume/#   AI 生成简历
│       │   ├── jd-analysis/    #   JD 匹配分析
│       │   ├── grammar-check/  #   语法与写作检查
│       │   ├── cover-letter/   #   求职信生成
│       │   ├── translate/      #   简历翻译
│       │   └── models/         #   可用 AI 模型列表
│       ├── resume/             # 简历 CRUD、导出、解析、分享
│       ├── share/              # 公开分享访问
│       ├── user/               # 用户信息与设置
│       └── auth/               # NextAuth 认证
├── components/
│   ├── ui/                     # shadcn/ui 基础组件
│   ├── editor/                 # 编辑器画布、区块、字段、弹窗
│   ├── ai/                     # AI 对话面板与气泡
│   ├── preview/templates/      # 50 套简历模板
│   ├── dashboard/              # 仪表盘卡片、网格、弹窗
│   ├── landing/                # 落地页、FAQ 与模板展示
│   ├── desktop/                # 桌面端更新提示
│   └── layout/                 # 头部、主题、语言切换
├── lib/
│   ├── db/                     # Schema、仓库、迁移、适配器
│   ├── auth/                   # 认证配置
│   └── ai/                     # AI 提示词、工具、模型配置
├── hooks/                      # 自定义 React Hooks（7 个）
├── stores/                     # Zustand 状态仓库（简历、编辑器、设置、UI、引导）
└── types/                      # TypeScript 类型定义
```

桌面端相关代码位于 `electron/`（main/preload）、`resources/`（图标与启动页）与 `config/electron-builder.config.cjs`；跨平台构建驱动在 `scripts/build-standalone.mjs`、`scripts/build-desktop.mjs` 与 `scripts/build-electron.mjs`。

数据库选择规则：

| 配置 | 结果 |
|---|---|
| `DB_TYPE=postgresql` + `DATABASE_URL` | 使用 PostgreSQL |
| 未设置 `DB_TYPE`，但设置了 `DATABASE_URL` | 使用 PostgreSQL，并输出提示要求显式设置 `DB_TYPE=postgresql` |
| `DB_TYPE=sqlite` | 使用 SQLite；如同时设置 `DATABASE_URL`，会提示该 URL 被忽略 |
| `DB_TYPE` 为无效值 | 输出警告并使用 SQLite（若同时设置 `DATABASE_URL`，仍按 PostgreSQL 处理） |
| 生产环境未设置 `DB_TYPE` 且无 `DATABASE_URL` | 为兼容已有安装继续使用 SQLite，并输出提示 |

## 常用命令

| 命令 | 说明 |
|---|---|
| `pnpm dev` | 启动开发服务器 |
| `pnpm build` | 生产构建（不含 standalone 产物） |
| `pnpm build:standalone` | 生成 standalone 产物，用于裸机/Docker |
| `pnpm dev:desktop` | 启动 Electron 桌面端开发循环 |
| `pnpm build:desktop` | 构建桌面端所需 standalone 与 Electron bundles |
| `pnpm dist:mac` / `pnpm dist:win` | 本机构建 macOS / Windows 安装包 |
| `pnpm type-check` | TypeScript 类型检查 |
| `pnpm lint` | ESLint 检查 |
| `pnpm db:generate` | 生成 SQLite 迁移 |
| `pnpm db:generate:pg` | 生成 PostgreSQL 迁移 |
| `pnpm db:migrate` | 执行迁移 |
| `pnpm db:seed` | 填充示例数据 |
| `pnpm db:backup` | 创建 SQLite 一致性备份并清理旧备份 |

## 截图

| 模板画廊 | 简历编辑器 |
|:---:|:---:|
| ![模板画廊](images/template-list.png) | ![简历编辑器](images/resume-edit.png) |

| AI 优化 | JD 匹配分析 |
|:---:|:---:|
| ![AI 优化](images/ai%20优化.png) | ![JD 匹配分析](images/JD%20匹配分析.png) |

| 模拟面试 | 面试报告 |
|:---:|:---:|
| ![模拟面试](images/模拟面试.png) | ![面试报告](images/面试报告.png) |

## 文档与发布记录

- 版本更新请查看 [`changelog/`](./changelog/)
- 架构说明请查看 [`ARCHITECTURE.md`](./ARCHITECTURE.md)
- 功能想法请查看 [`FEATURE-IDEAS.md`](./FEATURE-IDEAS.md)

## 社区

- [Linux.do](https://linux.do/)

---

如果你想把 JadeAI 部署到自己的服务器，建议先用本地 Docker 流程验证，再迁移到正式环境。

## 参与贡献

欢迎贡献代码！请按照以下步骤：

1. Fork 本仓库
2. 创建功能分支：`git checkout -b feat/your-feature`
3. 提交更改：`git commit -m 'feat: add your feature'`
4. 推送分支：`git push origin feat/your-feature`
5. 提交 Pull Request

## 常见问题

<details>
<summary><b>AI 配置是如何工作的？</b></summary>

JadeAI 不需要在服务端配置 AI API 密钥。每位用户在应用内的 **设置 > AI** 中自行配置 AI 供应商（OpenAI、Anthropic 或任意兼容 OpenAI 协议的端点）、API Key 和模型。API 密钥仅存储在浏览器的 localStorage 中，不会发送到服务端存储。

想用一个 Key 覆盖 200+ 模型，可以用 [OrcaRouter](https://www.orcarouter.ai/)，Base URL 填 `https://api.orcarouter.ai/v1`。完整步骤见 [AI 模型配置](#ai-模型配置)。

</details>

<details>
<summary><b>不使用 OAuth 时认证如何工作？</b></summary>

当 `AUTH_ENABLED=false`（默认）时，JadeAI 使用 FingerprintJS 进行浏览器指纹识别。系统为每个浏览器生成唯一的指纹 ID 作为用户标识。无需登录界面 — 用户可以直接开始创建简历。

</details>

<details>
<summary><b>PDF 导出是如何实现的？</b></summary>

PDF 导出使用 Puppeteer Core + @sparticuz/chromium。50 套模板各有独立的服务端导出处理器，将简历渲染为高保真 PDF。同时支持 DOCX、HTML、TXT 和 JSON 格式导出。

</details>

## 上游 Star History

<a href="https://www.star-history.com/?repos=LingyiChen-AI%2FJadeAI&type=date&legend=top-left">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/chart?repos=LingyiChen-AI/JadeAI&type=date&theme=dark&legend=top-left&sealed_token=LemjPqjrjM3gQ-PUAAFWkzoN8CiA06qE0dBVrf0gWA53oH1U0deeDwrP9rzreUm25934qefo8M1gzGe0kYTl1nrj60_Y_NLxCg4rXOXKtduiRyu2LO1qZA" />
    <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/chart?repos=LingyiChen-AI/JadeAI&type=date&legend=top-left&sealed_token=LemjPqjrjM3gQ-PUAAFWkzoN8CiA06qE0dBVrf0gWA53oH1U0deeDwrP9rzreUm25934qefo8M1gzGe0kYTl1nrj60_Y_NLxCg4rXOXKtduiRyu2LO1qZA" />
    <img alt="Star History Chart" src="https://api.star-history.com/chart?repos=LingyiChen-AI/JadeAI&type=date&legend=top-left&sealed_token=LemjPqjrjM3gQ-PUAAFWkzoN8CiA06qE0dBVrf0gWA53oH1U0deeDwrP9rzreUm25934qefo8M1gzGe0kYTl1nrj60_Y_NLxCg4rXOXKtduiRyu2LO1qZA" />
  </picture>
</a>

## 许可证

[Apache License 2.0](LICENSE)
