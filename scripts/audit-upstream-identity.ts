/**
 * 上游身份与推广内容门禁：扫描发货面文件，禁止上游站点身份、关联产品推广
 * 与站长验证文件混入 fork 产物。
 *
 * 背景（见 docs/fork-notes.md §4）：
 * - 上游作者会在 landing/README/SEO 功能中硬编码自家域名、关联产品徽章
 *   与百度站长验证文件；这些内容对 fork 无价值且会污染部署身份。
 * - 过去靠合并后手工 grep 审计，容易漏检。本脚本把同样的检查固化为
 *   CI 常驻门禁：任何上游合并一旦重新引入，质量门直接红灯。
 *
 * 扫描范围是「发货面」：随应用/镜像/桌面端分发或影响产品行为的文件。
 * 文档面（docs/、changelog/、README.md 等）合法引用上游出处，不在此列。
 *
 * 运行：pnpm audit:upstream
 * 退出码：发现违规为 1，干净为 0。
 */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

interface Pattern {
  id: string;
  re: RegExp;
  label: string;
}

/** 禁用模式：全部大小写不敏感。新增模式时同步更新 docs/fork-notes.md §4。 */
const PATTERNS: Pattern[] = [
  { id: 'launchai', re: /launchai/i, label: '上游关联产品推广 LaunchAI' },
  { id: 'orcarouter', re: /orcarouter/i, label: '上游关联产品推广 OrcaRouter' },
  { id: 'cturing', re: /jadeai\.cturing\.cn/i, label: '上游站点域名' },
  { id: 'twwch', re: /twwch/i, label: '上游作者账号' },
  { id: 'lingyichen', re: /lingyichen/i, label: '上游仓库身份' },
  { id: 'baidu-verify', re: /baidu_verify_codeva/i, label: '上游百度站长验证文件' },
  { id: 'lessup-pages', re: /lessup\.github\.io/i, label: '旧 GitHub Pages 身份' },
  { id: 'build-workbench', re: /build-workbench/i, label: '已退役的中间组织身份（现规范身份为 holtwood-forks）' },
];

/**
 * 例外清单：(文件路径正则 × 模式 id) 级精确豁免，每条必须有理由。
 * 例外只用于运维管道——同步上游本身必须引用上游地址，这不属于混入。
 */
const ALLOWLIST: { file: RegExp; pattern: string; reason: string }[] = [
  {
    file: /^\.github\/workflows\/upstream-sync\.yml$/,
    pattern: 'lingyichen',
    reason: '上游同步 workflow 必须引用上游仓库地址才能 fetch',
  },
];

/** 发货面目录（递归扫描）。 */
const SCAN_DIRS = [
  'src',
  'messages',
  'electron',
  'resources',
  'config',
  'public',
  'pages-site',
  'scripts',
  'drizzle',
  '.github/workflows',
];

/** 发货面根级文件。 */
const SCAN_FILES = [
  'package.json',
  'next.config.ts',
  'Dockerfile',
  'docker-compose.yml',
  'docker_run_local.sh',
  'docker_publish.sh',
  'components.json',
  'tsconfig.json',
  'vitest.config.ts',
  'eslint.config.mjs',
  'postcss.config.mjs',
  'drizzle.config.ts',
  'drizzle-pg.config.ts',
  'pnpm-workspace.yaml',
];

/** 二进制扩展名跳过（字体、图片、安装包资源）。 */
const BINARY_EXT =
  /\.(woff2?|ttf|otf|eot|png|jpe?g|gif|ico|icns|webp|avif|mp4|webm|pdf|zip|gz|exe|dll|bin)$/i;

/** 生成文件跳过：lockfile 由 pnpm 重新生成，不可能也不必要人工审计。 */
const GENERATED_FILES = new Set(['pnpm-lock.yaml']);

/**
 * 结构性豁免文件：本脚本自身必须包含禁用模式的字面值才能检测它们，
 * 不属于混入。除自检用途外不得向此清单添加文件——运维引用走 ALLOWLIST。
 */
const SCAN_EXEMPT_FILES = new Set(['scripts/audit-upstream-identity.ts']);

/** 单文件大小上限，超出视为产物类文件跳过。 */
const MAX_FILE_BYTES = 1024 * 1024;

function isAllowlisted(relPath: string, patternId: string): boolean {
  return ALLOWLIST.some((entry) => entry.pattern === patternId && entry.file.test(relPath));
}

function* walk(dir: string): Generator<string> {
  let entries;
  try {
    entries = readdirSync(dir, { withFileTypes: true });
  } catch {
    return; // 目录不存在（如可选的 pages-site）时静默跳过
  }
  for (const entry of entries) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      yield* walk(full);
    } else if (entry.isFile()) {
      yield full;
    }
  }
}

interface Violation {
  file: string;
  line: number;
  pattern: Pattern;
  text: string;
}

function scanFile(path: string, relPath: string): Violation[] {
  if (BINARY_EXT.test(path) || GENERATED_FILES.has(relPath) || SCAN_EXEMPT_FILES.has(relPath))
    return [];
  try {
    if (statSync(path).size > MAX_FILE_BYTES) return [];
  } catch {
    return [];
  }
  let content: string;
  try {
    content = readFileSync(path, 'utf8');
  } catch {
    return [];
  }
  const violations: Violation[] = [];
  const lines = content.split('\n');
  for (let i = 0; i < lines.length; i++) {
    for (const pattern of PATTERNS) {
      if (!pattern.re.test(lines[i])) continue;
      if (isAllowlisted(relPath, pattern.id)) continue;
      violations.push({ file: relPath, line: i + 1, pattern, text: lines[i].trim() });
    }
  }
  return violations;
}

function main() {
  const root = process.cwd();
  const violations: Violation[] = [];

  // Windows 上 path 分隔符是反斜杠，统一归一化为正斜杠，
  // 否则 ALLOWLIST 与豁免清单的正则在桌面端开发机上无法命中。
  const toPosix = (p: string) => p.replace(/\\/g, '/');
  for (const dir of SCAN_DIRS) {
    for (const file of walk(join(root, dir))) {
      violations.push(...scanFile(file, toPosix(relative(root, file))));
    }
  }
  for (const file of SCAN_FILES) {
    violations.push(...scanFile(join(root, file), file));
  }

  if (violations.length === 0) {
    console.log('上游身份门禁通过：发货面未发现上游推广或站点身份内容。');
    return;
  }

  console.error(`发现 ${violations.length} 处上游身份/推广内容混入：\n`);
  for (const v of violations) {
    console.error(`  ${v.file}:${v.line}  [${v.pattern.label}]`);
    console.error(`    ${v.text.slice(0, 120)}`);
  }
  console.error(
    '\n处理策略见 docs/fork-notes.md §4：上游推广与站点身份一律剔除；' +
      '确属运维必需的引用，在 scripts/audit-upstream-identity.ts 的 ALLOWLIST 中登记理由。',
  );
  process.exitCode = 1;
}

main();
