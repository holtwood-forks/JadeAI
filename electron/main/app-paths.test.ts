import { describe, expect, it, vi } from 'vitest';
import { resolveAssetRoot } from './app-paths';

// These tests exercise only the pure path-selection logic. Importing the real
// Electron package under plain Node attempts to download the desktop binary,
// which is unnecessary here and can hang parallel test workers on a fresh
// checkout.
vi.mock('electron', () => ({ app: {} }));

describe('resolveAssetRoot', () => {
  it('uses resourcesPath when packaged', () => {
    expect(
      resolveAssetRoot({
        isPackaged: true,
        resourcesPath: '/Applications/JadeAI.app/Contents/Resources',
        appRoot: '/repo',
      }),
    ).toBe('/Applications/JadeAI.app/Contents/Resources');
  });

  it('uses the repo root when not packaged', () => {
    expect(
      resolveAssetRoot({
        isPackaged: false,
        resourcesPath: '/somewhere/electron/dist/resources',
        appRoot: '/repo',
      }),
    ).toBe('/repo');
  });
});
