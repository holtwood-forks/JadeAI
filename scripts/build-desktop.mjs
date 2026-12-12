#!/usr/bin/env node
// Desktop packaging requires Next's standalone output plus the Electron
// main/preload bundles. Keep the sequence in Node so it behaves the same on
// POSIX shells, Windows cmd.exe, and Corepack-only environments.

import { spawnSync } from 'node:child_process';

function run(script) {
  const result = spawnSync(process.execPath, [script], { stdio: 'inherit' });
  if (result.error) throw result.error;
  if (result.signal) {
    throw new Error(`${script} terminated with signal ${result.signal}`);
  }
  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}

run('scripts/build-standalone.mjs');
run('scripts/build-electron.mjs');
