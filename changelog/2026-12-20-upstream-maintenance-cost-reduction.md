# 2026-12-20 上游维护减负：身份门禁自动化、同步成本预估与风险分级验证

## 本次目的

fork 与上游同步的真实成本不在冲突数量，而在三处：每次同步重新消化手工流程的认知负荷、合并后剔除上游推广/站点身份的「去上游化」审计、以及不分规模一律全量的验证矩阵。本次把这三处的机械部分固化为自动化与分级流程，降低未来每次同步的负担与漏检风险。

## 本次改动

1. **上游身份门禁自动化（`pnpm audit:upstream`）**
   - 新增 `scripts/audit-upstream-identity.ts`：扫描发货面（src/、messages/、electron/、public/、workflows 等），禁止 LaunchAI/OrcaRouter 推广、上游站点域名、作者账号、百度验证文件、旧 Pages 身份等模式混入；支持带理由的精确豁免（ALLOWLIST）与自检豁免。
   - 接入 CI 质量门（lint 之后）与 `scripts/verify-release.sh`，常驻执行——上游合并一旦重新引入立即红灯，不再依赖同步时人工 grep。

2. **upstream-sync workflow 成本预估**
   - 提醒 issue 新增「同步成本预估」：上游改动按区域分类计数（recruit/桌面/依赖/db/PDF/i18n/文档）、与 fork 分歧文件交集得出预估冲突面（附文件清单）、按验证矩阵建议验证级别；landing/README 改动时附 §4 推广风险警示。
   - 用 2026-12 同步的真实数据演练验证：129 个上游文件、91 个重叠，正确识别依赖触发 docker 加项。

3. **fork-notes.md 流程更新**
   - §7 验证步骤改为风险分级矩阵：T3 标准基线 + docker/desktop 可叠加加项 + T4 轻量，不再每次全量。
   - §4 新增 `git merge -s ours` 整体拒绝记录方式：整段不想要的上游区间用 ours 合并保留台账，避免 cherry-pick 丢失评估记录。
   - §11 新增同步价值复审触发器：连续 2 次零采纳降级季度复查，再连续 2 季度零采纳转按需 cherry-pick；上游重新活跃可随时恢复。

## 验证

- `pnpm lint` / `pnpm type-check` / `pnpm audit:upstream` 全绿；门禁脚本阴性测试（植入违规样本）正确报警并退出码 1。
- 门禁上线时仓库发货面零现存违规，无需连带清理。
