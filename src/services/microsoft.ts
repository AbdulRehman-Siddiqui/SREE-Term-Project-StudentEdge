import * as AuthSession from 'expo-auth-session';
import * as WebBrowser from 'expo-web-browser';
import { microsoftConfig } from './config';
import { UserFacingError } from './errors';

WebBrowser.maybeCompleteAuthSession();

export const MICROSOFT_UNAVAILABLE =
  'Microsoft sign-in is not responding right now. Please try again in a few minutes.';

export interface MicrosoftTokens {
  idToken: string;
  accessToken: string;
}

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new UserFacingError(MICROSOFT_UNAVAILABLE)), ms);
    promise.then(
      (v) => {
        clearTimeout(t);
        resolve(v);
      },
      (e) => {
        clearTimeout(t);
        reject(e);
      },
    );
  });
}

/**
 * Runs the real Microsoft Entra ID (UCP Office 365) sign-in in the system browser and
 * returns the tokens. Returns null if the user closed the browser.
 * Any network or service failure is turned into a readable UserFacingError.
 */
export async function promptMicrosoftSignIn(): Promise<MicrosoftTokens | null> {
  if (!microsoftConfig.clientId) {
    throw new UserFacingError('Microsoft sign-in is not configured for this build. Use dev mode or set EXPO_PUBLIC_MS_CLIENT_ID.');
  }
  let discovery: AuthSession.DiscoveryDocument;
  try {
    discovery = await withTimeout(
      AuthSession.fetchDiscoveryAsync(`https://login.microsoftonline.com/${microsoftConfig.tenantId}/v2.0`),
      10000,
    );
  } catch {
    throw new UserFacingError(MICROSOFT_UNAVAILABLE);
  }

  const redirectUri = AuthSession.makeRedirectUri({ scheme: 'studentedge', path: 'auth' });
  const request = new AuthSession.AuthRequest({
    clientId: microsoftConfig.clientId,
    redirectUri,
    scopes: ['openid', 'profile', 'email', 'User.Read'],
    usePKCE: true,
    // Ask Microsoft to prefer UCP accounts in the account picker.
    extraParams: { domain_hint: 'ucp.edu.pk', prompt: 'select_account' },
  });

  const result = await request.promptAsync(discovery);
  if (result.type === 'cancel' || result.type === 'dismiss') return null;
  if (result.type !== 'success') {
    if (result.type === 'error' && result.error?.code === 'temporarily_unavailable') throw new UserFacingError(MICROSOFT_UNAVAILABLE);
    throw new UserFacingError('Microsoft sign-in did not complete. Please try again.');
  }

  try {
    const tokens = await withTimeout(
      AuthSession.exchangeCodeAsync(
        {
          clientId: microsoftConfig.clientId,
          code: result.params.code,
          redirectUri,
          extraParams: request.codeVerifier ? { code_verifier: request.codeVerifier } : undefined,
        },
        discovery,
      ),
      15000,
    );
    if (!tokens.idToken) throw new Error('missing id_token');
    return { idToken: tokens.idToken, accessToken: tokens.accessToken };
  } catch (e) {
    if (e instanceof UserFacingError) throw e;
    throw new UserFacingError(MICROSOFT_UNAVAILABLE);
  }
}

/** Reads the email claim from a Microsoft id_token without verifying it (Firebase verifies it). */
export function emailFromIdToken(idToken: string): string | null {
  try {
    const payload = idToken.split('.')[1];
    const json = JSON.parse(globalThis.atob(payload.replace(/-/g, '+').replace(/_/g, '/')));
    return json.email || json.preferred_username || json.upn || null;
  } catch {
    return null;
  }
}
