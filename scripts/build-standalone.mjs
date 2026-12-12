#!/usr/bin/env node
// Cross-platform standalone build driver. package.json cannot express
// `NEXT_OUTPUT=standalone` in a way that works in both POSIX shells and
// Windows cmd.exe, and nested `pnpm` calls fail in Corepack-only environments.

import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';

const require = createRequire(import.meta.url);

function packageBin(packageName, binPath) {
  return join(dirname(require.resolve(`${packageName}/package.json`)), binPath);
}

function run(args, env = {}) {
  const result = spawnSync(process.execPath, args, {
    stdio: 'inherit',
    env: { ...process.env, ...env },
  });
  if (result.error) throw result.error;
  if (result.signal) {
    throw new Error(`${args.join(' ')} terminated with signal ${result.signal}`);
  }
  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}

run([packageBin('tsx', 'dist/cli.mjs'), 'scripts/build-export-css.ts']);
run([packageBin('next', 'dist/bin/next'), 'build'], { NEXT_OUTPUT: 'standalone' });
