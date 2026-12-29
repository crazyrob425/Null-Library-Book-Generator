import { timingSafeEqual } from 'node:crypto';

/** Constant-time check that a client presented the configured automation token. */
export function authorizeAutomationToken(
  presented: string | undefined,
  expected: string | undefined,
): boolean {
  if (!presented || !expected) return false;
  const presentedBuf = Buffer.from(presented);
  const expectedBuf = Buffer.from(expected);
  if (presentedBuf.length !== expectedBuf.length) return false;
  return timingSafeEqual(presentedBuf, expectedBuf);
}

/** Read the `token` query parameter from a WebSocket request URL. */
export function readAutomationTokenFromUrl(requestUrl: string | undefined): string {
  if (!requestUrl) return '';
  try {
    return new URL(requestUrl, 'http://localhost').searchParams.get('token') ?? '';
  } catch {
    return '';
  }
}

/** The automation server refuses to start without a shared token. */
export function requireAutomationToken(env: NodeJS.ProcessEnv = process.env): string {
  const token = env.AUTOMATION_TOKEN?.trim() ?? '';
  if (!token) {
    throw new Error(
      'AUTOMATION_TOKEN is required. Set a long random value before starting the KDP automation server.',
    );
  }
  return token;
}
