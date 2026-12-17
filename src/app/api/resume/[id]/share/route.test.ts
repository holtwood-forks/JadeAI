import { describe, expect, it } from 'vitest';
import { DELETE, GET, POST } from './route';

describe('legacy single-share API', () => {
  it.each([
    ['GET', GET],
    ['POST', POST],
    ['DELETE', DELETE],
  ] as const)('%s returns 410 because only multi-share links are supported', async (_label, handler) => {
    const response = await handler();
    expect(response.status).toBe(410);
    await expect(response.json()).resolves.toMatchObject({ error: expect.stringContaining('multi-share') });
  });
});
