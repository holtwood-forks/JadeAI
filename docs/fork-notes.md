# Fork 维护手册：分歧地图与上游同步

本仓库是 [LingyiChen-AI/JadeAI](https://github.com/LingyiChen-AI/JadeAI) 的 fork，由 holtwood-forks 维护。当前定位是 **Docker Web 部署 + macOS/Windows Electron 桌面客户端**：Web 部署链、PDF/主题/版本历史体系由 fork 深化，桌面端在 2026-12 上游同步中恢复并按 fork 仓库身份适配。本文回答两个问题：**fork 与上游的差异在哪里**、**如何安全地同步上游**。

## 1. 分歧概况

- 上游地址：`https://github.com/LingyiChen-AI/JadeAI`，本地 remote 名为 `upstream`。
- 最近同步：2026-12-13 → 上游 `02388ed`（v0.8.2 后 1 个提交；上游相对共同祖先 `aca6fbb` 共 6 个提交，fork 约 166 个提交）。
- 本次同步采用完整 merge，但 PDF/保存/版本历史仍以 fork 实现为基底；上游只补入有价值的 UI、错误处理、取消保护与测试，不允许把 fork 的分页、快照导出和保存串行化回退到上游旧实现。
- 版本约定：自 fork v0.8.0 起**独立发版**。版本号以 `package.json` 为唯一来源，`v<version>` tag 打在 fork 自身提交上并创建 GitHub Release；上游 tag 只作为上游基线标记，不覆盖 fork 同名 tag。
- 桌面端约定：`electron/`、`resources/`、`config/electron-builder.config.cjs`、`.github/workflows/desktop-release.yml` 已恢复。Release 检查与下载指向 `holtwood-forks/JadeAI`；Web 版不预设公共 Docker 镜像命名空间，仍由仓库 Dockerfile 自行构建。

## 2. 自有模块（低冲突区）

fork 的改动应尽量落在独立的新文件中——以下位置为 fork 自有或深度重写，上游通常不会同形改动：

- `src/lib/pdf/pagination-strategy.ts`、`src/lib/pdf/snapshot-key.ts` 及配套回归测试
- `src/lib/resume-theme/`、`src/lib/resume-section/`、`src/lib/resume-template-shared/`
- `src/lib/rate-limit.ts`、`src/lib/runtime-mode.ts`、`src/lib/features.ts`
- `scripts/` 中 Docker、release、backup、export-css 与新增 `build-standalone.mjs` / `build-desktop.mjs`
- `.github/workflows/ci.yml`、`pages.yml`、`upstream-sync.yml`
- `Dockerfile`、`docker_run_local.sh`、`docker_publish.sh`、`docker-compose.yml`、`pages-site/`
- `changelog/`、`docs/`（含本文件）、`AGENTS.md`

**给贡献者的约定**：新增功能优先建新文件/新模块；必须改动上游共享文件时，改动尽量小而集中，并对照第 3 节评估冲突影响。

## 3. 共享热点文件（常驻冲突点与处理策略）

每次合并按下表机械执行，不要临场重新决策：

| 路径 | 上游状态 | fork 状态 | 合并策略 |
| --- | --- | --- | --- |
| `README.md` | 持续更新 | 已完全重写 | 保留 fork（`git checkout --ours`），再手工吸收上游仍适用的新说明 |
| `README.zh-CN.md` | 存在且可能改动 | 已删除 | `git rm`，保持删除 |
| `.gitignore` | `.superpowers/*` 写法 | `.superpowers/` 写法 | 保留 fork |
| `electron/`、`resources/`、`config/electron-builder.config.cjs` | main 仍在开发 | 已恢复并适配 fork | 吸收上游修复，但必须保持 Release repo 为 `holtwood-forks/JadeAI`、standalone 构建与 lazy Electron binary 适配 |
| `.github/workflows/desktop-release.yml` | 上游 release + 桌面打包 | fork 已改为自身 Release 说明 | 保留 fork 的「无固定 Docker 命名空间」表述；上游构建/打包修复可吸收 |
| `src/middleware.ts` | 存在 | 已改名 `src/proxy.ts` | 保留改名；上游对 middleware 的实质修改需手工对照移植到 `proxy.ts`，不要直接复制 matcher |
| `package.json`、`pnpm-lock.yaml` | 上游版本长期为 `0.1.0`，依赖/脚本会新增 | fork 版本独立，含 Docker/release/db/test 脚本 | 以 fork 版本与仓库元数据为准，手工合入上游 desktop/SEO scripts/deps；必须跑 `pnpm install --frozen-lockfile` |
| `messages/zh.json`、`en.json` | 会新增 key | fork 也频繁修改 | 通常自动合并；合并后校验 JSON、桌面/导出/SEO 文案两侧同步 |
| `.github/workflows/issue-spam-guard.yml` | 同名文件 | fork 自有版本 | 保留 fork |
| `src/lib/pdf/generate-pdf.ts` | 上游为旧版 A4/fit-one-page 管线 | fork 为 `applyPaginationStrategy` + continuous 渲染 + 共享 Chromium | **保留 fork 的分页策略**；上游对超时、取消、错误的修改需手工移植，不能整文件替换 |
| `src/app/api/resume/[id]/export/route.ts` | 上游用 `resolveUser` + 简单 GET/POST | fork 用 `resolveCurrentUser` + GET/POST 快照导出 | 保留 fork；新增布局参数时同时维护 `fitOnePage` 兼容与 fork 的函数签名 |
| `src/lib/pdf/snapshot-schema.ts` | 上游 PR 新增，校验较窄 | fork 已放开多语言、字体栈与业务字段 | 保留 fork 的宽松校验，CSS 注入字符仍需拒绝 |
| `src/components/editor/export-dialog.tsx`、`src/hooks/use-pdf-export.ts` | 上游有较新的取消保护与错误 UI | fork 为 POST 快照 + continuous + fit-one-page 提示 | 以 fork 快照体系为基底融合上游 UI/取消保护；保留 `beforeExport`、`flushSave` 与 `createPdfSnapshotKey` |
| `src/stores/resume-store.ts`、`src/hooks/use-editor.ts` | 上游有 loadError/retry、AbortController | fork 有版本历史、草稿快照、保存串行化、`flushSave` | 以 fork 为基底吸收上游错误恢复；不得丢失版本历史或保存串行化 |
| `src/components/preview/templates/*.tsx` | 上游可能做 SEO/markup 调整 | fork 已主题化 | 保留 fork 主题化实现，再做机械 SEO 改造；姓名单个 `<h1>` 使用 `data-resume-h1`，主题 CSS 必须同步覆盖 |
| `src/lib/seo.ts`、SEO 页面与 `src/lib/blog-data.ts` | 上游新增且硬编码上游站点/仓库 | fork 需要 env 驱动与部署适配 | 保留上游 SEO 结构；站点、repo、验证文件、营销链接必须改为 fork/env，不得硬编码上游域名 |

维护者本机 Git 可开启 `git rerere` 复用冲突解决方案；CI 与其他机器上 rerere 不生效，需按本表手工处理。

## 4. 已拒绝或必须改写的上游内容（避免重复评估）

- **LaunchAI 推广徽章**：上游作者为其关联产品导流，且硬编码色值、引入外部图片依赖。合并后如发现 `launchai` 字样一律剔除：`grep -ri launchai src/ messages/ README.md`。
- **上游站点所有权文件**：百度验证文件、上游 IndexNow key、上游自定义域名都不是 fork 资产。2026-12 合并已删除 `public/baidu_verify_codeva-*.html` 与上游旧 IndexNow key，并为 fork 生成独立 key；以后不得原样合入上游验证文件。
- **上游硬编码站点身份**：`jadeai.cturing.cn`、`twwch/JadeAI`、上游 Docker Hub namespace 只适用于上游。fork 使用 `PUBLIC_SITE_URL` / `PUBLIC_GITHUB_REPO`（默认 `holtwood-forks/JadeAI`），Release workflow 不承诺固定公共 Docker 镜像。
- **PR #101 式整体回退**：连续长页与快照导出本身已采纳，但任何把 `generate-pdf.ts`、export route、保存管线打回上游旧实现的合并都必须拒绝；只吸收错误处理、取消、测试与 UI 增量。
- **`.gitignore` 的 `.superpowers/*` 写法**：与 fork 现有 `.superpowers/` 语义等价，无需采纳。

### 整体拒绝的记录方式：`git merge -s ours`

上游产出中纯推广/不适用 burst 占比不低（2026-09~11 的非 merge 提交约一半属于此类）。对**整段都不想采纳**的上游区间，不要逐文件手工剔除，而用：

```bash
git merge -s ours upstream/main   # 记录「已评估并整体拒绝」，不产生任何文件变化
```

这样合并台账完整保留（未来 `HEAD..upstream/main` 不再重复出现这些提交），也避免 cherry-pick 丢失「哪些已评估」的信息。`-s ours` 只适用于整段拒绝；部分采纳的区间仍走标准 merge + 按表解决冲突。

### 门禁已自动化

推广/站点身份的 grep 审计已固化为 `pnpm audit:upstream`（`scripts/audit-upstream-identity.ts`），CI 质量门与 `release:check` 常驻执行，合并后不再需要人工 grep——只要 CI 绿，就说明没有混入。新增禁用模式时编辑脚本的 `PATTERNS` 并更新本节清单。

## 5. 2026-12 上游 v0.8.2 合并要点

本次合并的特殊状态应保留在维护者记忆中：

- 50 套模板的姓名 `<h1>` 已统一改为 `<div data-resume-h1>`，并在 `src/lib/resume-theme/build-theme-css.ts` 中补齐字号、颜色与深色背景反白选择器。模板内不应重新出现姓名 `<h1>`。
- `sitemap.xml`、`robots.txt`、`manifest.webmanifest` 与 OpenGraph 图标记为 `force-dynamic`，避免 standalone/Docker 镜像把构建机的 `PUBLIC_SITE_URL`、`FEATURE_RECRUIT`、`APP_NAME` 烘焙进去。
- `FEATURE_RECRUIT=false` 时，导航、sitemap 与 robots 都不应再公开 `/recruit`。
- 预览页与公开分享页的 `noindex/nofollow` layout 是 fork 额外隐私加固；上游后续改这些 client page 时不要把 layout 当冲突噪音删掉。
- `src/lib/seo.ts` 现在只在 server component / metadata route 组成中使用；不要在 client component 中直接 import。若未来客户端也需要 FAQ/文案，先把纯内容函数拆到独立模块，不要把 env 读取带进浏览器包。
- `src/lib/mock-resume.ts` 的示例简历不得显式写死全局黑/蓝主题色，否则 50 套模板详情/卡片预览会失去 fork 的按模板默认身份色；非颜色排版默认值可以继续共享。
- 模板库 50 个「使用模板」按钮共享一次 `useFingerprint()` 状态，且点击前必须等待指纹就绪；不要回退成每个按钮各自启动 FingerprintJS 或直接读可能尚未写入的 localStorage。
- Electron 的 `window.open`、`will-navigate` / `will-redirect` 协议与跨源拦截，以及安装包文件名的路径分隔符校验，都是桌面端安全边界，不是可裁剪的样板代码。
- 桌面端 `dev:desktop` 才需要 Electron binary；`build:electron` 只编译 main/preload，不应触发 100MB 运行时下载。Electron 单元测试通过 `vi.mock('electron')` 避免 plain-Node import 触发下载。
- 桌面端 PDF 导出优先使用本机 Chrome/Edge/Chromium；找不到浏览器时导出对话框提供打印回退。不要在客户端 shell 中静默开启远程 Chromium 下载。
- `prebuild` 与 desktop/standalone 构建不得嵌套假定 `pnpm` 可执行文件存在；维护者环境可能只有 `corepack pnpm`。

## 6. tag 与版本号事实

- 上游 v0.4.0–v0.7.0 的历史 tag 与 fork 早期基线相关；自 fork v0.8.0 起全局 `v<version>` 命名空间归 fork 自己使用。
- 上游 v0.8.x tag 必须命名空间化为 `refs/tags/upstream/v*`，例如本机当前有 `upstream/v0.8.0`、`upstream/v0.8.1`、`upstream/v0.8.2`。不要让上游 `v0.8.1` / `v0.8.2` 进入全局 tag 命名空间，否则 fork 未来无法使用同名版本。
- 不要对 origin 使用 `git push --tags`；上游命名空间 tag 不应推送。建议本地设置 `push.followTags false`。
- 新克隆仓库后建议按下述方式配置 upstream（按团队 Git 配置规范执行，不要让上游 tag 污染 fork 发版命名空间）：

```bash
git remote add upstream https://github.com/LingyiChen-AI/JadeAI.git
git config --replace-all remote.upstream.fetch '+refs/heads/*:refs/remotes/upstream/*'
git config --add remote.upstream.fetch '+refs/tags/*:refs/tags/upstream/*'
git config push.followTags false
```

若只想检查分支而不接受任何 tag，使用 `git fetch upstream --no-tags`。

**实测陷阱（2026-12，含完整实验矩阵）**：上游 tag 污染全局命名空间有三条独立通道，防御必须三层齐全：

1. **自动跟随**（默认行为）：无任何特殊配置时，普通 `git fetch upstream` 就会把指向已抓取提交的 tag 自动拉进全局命名空间。根治：`git config remote.upstream.tagOpt --no-tags`（对该 remote 永久关闭自动跟随，且**不影响**命名空间 refspec 显式镜像）。
2. **`fetch.pruneTags=true`**：若机器全局配置开启，它会**覆盖一切**——`--no-tags` 命令行与 `remote.upstream.tagOpt` 双双失效，tag 仍按 `refs/tags/*:refs/tags/*` 进全局命名空间，甚至试图覆盖 fork 自己的 `v0.8.0`（均实测复现）。唯一解法：仓库级 `git config fetch.pruneTags false` 覆盖全局。
3. **`push.followTags=true`**：若被污染的上游 annotated tag 指向 main 可达的提交，一次普通 `git push origin main` 就会把上游 tag 推上 origin，触发 release 自动化发布错误产物（2026-12-20 实测发生：误发 v0.8.1 Release 含三平台安装包，已删除）。防御：`git config push.followTags false`；push 前可用 `git push --dry-run origin main` 预检。

**本机根治配置（三层全部已应用并实测验证）**：

```bash
git config fetch.pruneTags false                              # 仓库级，对抗全局 pruneTags=true
git config remote.upstream.tagOpt --no-tags                   # 关闭该 remote 的 tag 自动跟随
git config --add remote.upstream.fetch '+refs/tags/*:refs/tags/upstream/*'   # 上游 tag 显式镜像进命名空间
```

验证方法：普通 `git fetch upstream` 后，`git tag -l 'v*'` 应只见 fork 自己的版本 tag，`git tag -l 'upstream/*'` 应完整镜像上游 tag。逐条命令防护（`git -c fetch.pruneTags=false fetch upstream --no-tags`）仍有效，但要求每次不忘——优先用上面的永久配置。

**tag 命名空间审计实录（2026-12-20 对抗性审核）**：

- fork 在 origin 上的版本 tag（v0.3.5…v0.8.0）全部是 fork 自己的发布 lineage（main 可达、与上游同名 tag 指向不同 commit）——v0.4.0…v0.7.0 与上游**同名不同 commit**，是永久并存的撞名，靠 `upstream/` 命名空间消歧，不要试图"统一"。
- 事故连锁反应：误推 tag 触发 release 自动化后，即使中途删除远端 tag，发布 job 创建 Release 时会把 tag 重新创建为**轻量 tag 且指向当时的 main HEAD**——origin 一度出现指向文档提交的垃圾 v0.8.1。删除 Release 不会连带删 tag（`gh release delete` 需 `--cleanup-tag`）。该垃圾 tag 已于 2026-12-20 从 origin 清除，fork 可正常使用 v0.8.1 发版。上游已占用 v0.8.1/v0.8.2，fork 版本号撞名时照常发自己的——命名空间机制已消歧。
- 机器全局 `fetch.prune=true` 与手工镜像 refspec 组合是剪刀：`git fetch origin '+refs/tags/*:refs/tags/*'` 会把本地所有 origin 没有的 tag（包括整个 `upstream/*` 命名空间）** prune 掉**（实测发生，靠重新 fetch upstream 恢复）。手工 tag 镜像操作一律加 `--no-prune`。
- 事故期间观察到上游的「Build & Push Docker Image」workflow 在 fork 仓库里运行——tag 指向上游提交时，GitHub 按**该提交树里的 workflow 文件**执行。这再次说明错误 tag 不只是命名问题，会引入并执行上游的自动化。

## 6.5 仓库安全姿态（2026-12-20 对抗性治理后）

GitHub 侧的以下设置在仓库内容中不可见，在此备案：

- **Secret scanning + push protection**：已开启（公开仓免费）。推送含密钥的提交会被服务端拦截。
- **main 分支保护**：要求 `quality` check 绿才能合并 PR（strict 模式）；禁止 force-push 与删除 main；`enforce_admins=false`——维护者 admin 直推 main 的工作流不受影响，保护主要约束外部 PR 与防误操作。
- **Workflow token 默认为 read**：`GITHUB_TOKEN` 仓库级默认只读，各 workflow 用 `permissions:` 显式按需授权。注意已知平台缺陷：`gh issue create` 走 GraphQL createIssue mutation 会被 GITHUB_TOKEN 拒绝（即使授权齐全），写操作一律用 `gh api` REST 端点。
- **Dependabot 未开启**：依赖安全更新靠 `pnpm audit` 人工节奏与 overrides 机制（见 pnpm-workspace.yaml）。
- **身份演进**：lessup → build-workbench → **holtwood-forks**（现规范身份）。旧名均为退役身份，门禁扫描拦截。

## 7. 标准同步流程

```bash
# 1. 拉取上游，查看落后多少（前置：本机已按 §6 完成三层根治配置；
#    未配置的机器改用 git -c fetch.pruneTags=false fetch upstream --no-tags）
git fetch upstream
git rev-list --count HEAD..upstream/main
git log --oneline HEAD..upstream/main   # 逐条浏览，先想好采纳/拒绝

# 2. 合并（用 merge，不要 rebase——fork 历史已发布）
#    整段都不想采纳时用 git merge -s ours upstream/main 记录拒绝（见 §4）
git merge upstream/main

# 3. 按第 3 节表格解决冲突；按第 4 节剔除推广/站点所有权内容

# 4. 按风险分级矩阵验证（见下表，无独立 pnpm 时用 corepack pnpm）

# 5. 确认推广与上游站点身份未混入（CI 已常驻，合并后本地跑一次即可）
pnpm audit:upstream

# 6. 合并提交写明采纳/拒绝了什么；用户可见变化写入 CHANGELOG.md [Unreleased]
```

### 验证矩阵（按上游触碰面分级，不必每次全量）

| 级别 | 触发条件（上游改动了） | 验证内容 |
| --- | --- | --- |
| T3 标准（基线） | `src/` 或 `messages/` 任意产品代码 | `install --frozen-lockfile` + lint + audit:upstream + type-check + test + `DB_TYPE=sqlite SQLITE_PATH=":memory:" pnpm build` |
| +docker 加项 | 依赖、db schema、Dockerfile/导出链路 | 基线之上再跑 `docker:build` + `docker:smoke` |
| +desktop 加项 | `electron/`、`resources/`、desktop-release | 基线之上再跑 `node scripts/build-desktop.mjs` + `pnpm exec vitest run electron` |
| T4 轻量 | 仅 docs/README/workflows，未触碰产品代码 | lint + type-check + test |

upstream-sync workflow 的提醒 issue 会自动给出建议级别；两个加项可叠加（同时触发就都跑）。拿不准时升一级，不要降一级。

**本地环境备注（WSL/Docker 构建）**：容器 DNS 若只返回 IPv6 而 Docker 无 IPv6 路由，`apt-get update` 会一直 Ignore；Dockerfile 已设置 `Acquire::ForceIPv4 "true"`。宿主机代理只监听 `127.0.0.1` 时，容器无法通过 `host.docker.internal` 访问；需让代理监听局域网地址，或改用 `docker build --network=host` 并传入 `127.0.0.1` 代理地址。

**本地环境备注**：`.agents/`、`agent/`、`data/`、`.worktrees/` 是 gitignored 的 AI 工具目录。它们已被 `tsconfig.json` 的 `exclude` 与 `eslint.config.mjs` 的 `globalIgnores` 排除；若日后新增 AI 工具目录，同步扩展这两处列表。

**本地环境备注（worktree 嵌套陷阱）**：在仓库内部的 `.worktrees/` 里检出 worktree 做 `next build` 会失败——Turbopack 依据 lockfile 把工作区根推断为外层仓库，编译的是外层代码。lint/type-check/test 不受影响（按 cwd 解析）。需要构建验证时把 worktree 放仓库外：`git worktree move <path> ../<name>`。移植上游修复验证构建时尤其注意。

## 8. 字体能力清单（fork 的核心增量）

上游只有少量预设 `fontFamily`，没有组合字体栈、没有本地 `@font-face` 注入。fork 的字体能力由以下部分组成，维护时优先保住这些文件：

- 新增：`src/lib/font-stacks.ts`（预置栈、`@font-face`、DOCX 东西方字体解析）、`src/lib/resume-theme/{build-theme-css,theme-config,default-theme}.ts`
- 资源：`public/fonts/InterVariable.woff2`、`public/fonts/custom/*`、`public/fonts/NotoSansSC-*` 及对应 LICENSE
- 接入点：`src/app/layout.tsx`（全局字体）、`src/components/preview/resume-preview.tsx`、`src/components/editor/theme-editor.tsx`、`src/app/api/resume/[id]/export/builders.ts`、`src/app/api/resume/[id]/export/docx.ts`、`src/app/api/resume/[id]/export/route.ts`

字体栈的通用族必须排在 `Noto Sans SC` 之前（`Georgia, serif, "Noto Sans SC"`），否则 Docker PDF 中衬线/等宽字体会被 Noto 的拉丁字形覆盖。DOCX 不写入应用内置字体，eastAsia 回退 `Microsoft YaHei`。

## 9. 同步检查自动化

`.github/workflows/upstream-sync.yml` 每周一（UTC）自动运行：fetch 上游 → 统计领先提交数 → 若有新提交且不存在未关闭的提醒 issue，则自动创建「上游同步提醒」issue；无新提交时不产生任何动静。支持在 Actions 页面手动触发（workflow_dispatch）。提醒 issue 除新提交清单外，还附带**同步成本预估**：上游改动按区域分类（recruit/桌面/依赖/db/PDF/i18n/文档）、与 fork 分歧文件的交集（预估冲突面）、按 §7 矩阵建议的验证级别，以及 landing/README 改动时的 §4 推广风险警示——动手前即可判断这次同步是半小时还是半天。

提醒 issue 依赖仓库的 Issues 功能：holtwood-forks/JadeAI 已开启（GitHub fork 默认关闭 Issues；其他仓库复用本 workflow 前需在 Settings → General → Features 勾选 Issues，否则 `gh issue create` 会失败）。提醒正文由 `printf` 参数生成，上游提交信息即使含反引号等字符也只会按字面渲染，无命令注入风险。

**启用前提（重要）**：GitHub fork 上定时 workflow **默认禁用**——推送后需在 Actions 页找到 Upstream Sync Check 手动 Enable；另外仓库 60 天无活动时 GitHub 会自动停用定时任务，届时同样在 Actions 页重新启用。

## 10. gh CLI 默认仓库

本仓库同时配置 origin（holtwood-forks/JadeAI）与 upstream（LingyiChen-AI/JadeAI）两个 remote。gh CLI 对 fork 仓库**默认解析到 upstream**，导致 `gh run view/watch`、`gh issue` 等命令不带 `-R` 时可能 404。新环境克隆后可执行 `gh repo set-default holtwood-forks/JadeAI`，或所有命令显式加 `-R holtwood-forks/JadeAI`。

## 11. 同步价值复审触发器

上游价值呈下降趋势（recruit burst 已结束、electron 自 2026-08 休眠、近期产出近半为推广内容），但偶发高价值功能（2026-11 SEO、2026-10 pdf-continuous）仍证明保持 merge 通道值得。不做硬分叉决断，改用客观触发器：

- **连续 2 次同步零采纳**（全部提交要么 `-s ours` 拒绝、要么无实质内容）→ 降级为**季度复查**：关闭每周提醒改手动触发，同步节奏自行安排。
- **降级后连续 2 个季度仍零采纳** → 转为**按需 cherry-pick**：关闭例行检查，仅在上游出现 fork 需要的具体修复时单独移植；merge 通道保留但不再主动维护。
- 上游若重新活跃且产出方向与 fork 一致（桌面、PDF、编辑器稳定性）→ 随时恢复每周检查。

判断「采纳」的标准：上游内容以实质文件变化落地（`-s ours` 纯记录不算采纳）。每次同步在合并提交信息里记一句采纳/拒绝统计，复审时才有据可查。
