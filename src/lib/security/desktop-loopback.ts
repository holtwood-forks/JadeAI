export const DESKTOP_API_TOKEN_HEADER = 'x-jade-desktop-token';

export type DesktopLoopbackEnv = Record<string, string | undefined>;

export type DesktopLoopbackValidation =
  | { ok: true }
  | { ok: false; status: number; error: string };

export function validateDesktopLoopbackHeaders(
  headers: { get(name: string): string | null },
  env: DesktopLoopbackEnv = process.env,
): DesktopLoopbackValidation {
  if (env.JADE_RUNTIME !== 'desktop') return { ok: true };

  const expectedHost = env.PORT ? `127.0.0.1:${env.PORT}` : null;
  if (!expectedHost || headers.get('host') !== expectedHost) {
    return { ok: false, status: 403, error: 'Forbidden desktop host' };
  }

  const expectedToken = env.JADE_DESKTOP_TOKEN;
  if (!expectedToken || headers.get(DESKTOP_API_TOKEN_HEADER) !== expectedToken) {
    return { ok: false, status: 403, error: 'Forbidden desktop request' };
  }

  return { ok: true };
}
