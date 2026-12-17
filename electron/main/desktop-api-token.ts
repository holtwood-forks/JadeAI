import type { Session } from 'electron';

export const DESKTOP_API_TOKEN_HEADER = 'x-jade-desktop-token';

export interface DesktopApiTokenInjection {
  setTrustedOrigin(origin: string | null): void;
  setToken(nextToken: string): void;
}

export function installDesktopApiTokenInjection(
  targetSession: Session,
  initialToken: string,
): DesktopApiTokenInjection {
  let trustedOrigin: string | null = null;
  let token = initialToken;

  targetSession.webRequest.onBeforeSendHeaders((details, callback) => {
    const requestHeaders = { ...details.requestHeaders };
    for (const name of Object.keys(requestHeaders)) {
      if (name.toLowerCase() === DESKTOP_API_TOKEN_HEADER) delete requestHeaders[name];
    }

    if (trustedOrigin !== null) {
      try {
        if (new URL(details.url).origin === trustedOrigin) {
          requestHeaders[DESKTOP_API_TOKEN_HEADER] = token;
        }
      } catch {
        // Malformed request URL: pass it through without the desktop credential.
      }
    }
    callback({ requestHeaders });
  });

  return {
    setToken(nextToken) {
      token = nextToken;
    },
    setTrustedOrigin(origin) {
      if (origin === null) {
        trustedOrigin = null;
        return;
      }
      trustedOrigin = new URL(origin).origin;
    },
  };
}
