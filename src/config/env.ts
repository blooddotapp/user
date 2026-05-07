
import { getExpoGoProjectConfig } from 'expo';
import { NativeModules, Platform } from 'react-native';

/** Matches `http://localhost:3001` or `http://127.0.0.1:3001` (+ optional path). */
const LOOPBACK_BASE_URL = /^(https?:\/\/)(localhost|127\.0\.0\.1)(:\d+)?(\/.*)?$/i;

function hostnameLooksLikeTunnelRelay(host: string): boolean {
  const h = host.toLowerCase();
  return (
    h.includes('exp.direct') ||
    h.includes('ngrok') ||
    h.includes('ngrok-free') ||
    h.includes('devtunnels') ||
    h.endsWith('.exp.host')
  );
}

function readUrlHostname(url: string): string | null {
  try {
    return new URL(url).hostname || null;
  } catch {
    return null;
  }
}

function isLocalhost(hostname: string): boolean {
  return hostname === 'localhost' || hostname === '127.0.0.1';
}

/**
 * When Metro runs on your Mac on normal LAN, this is that Mac’s IP (from Expo or the bundle URL).
 * When you use `expo start --tunnel`, the “host” is something like `*.exp.direct` — we skip that
 * because your API is not served from the tunnel hostname.
 */
function metroBundlingComputerHost(): string | null {
  const fromExpoGo = getExpoGoProjectConfig()?.debuggerHost?.split(':')[0];
  if (fromExpoGo && !hostnameLooksLikeTunnelRelay(fromExpoGo)) {
    return fromExpoGo;
  }

  const scriptURL = NativeModules.SourceCode?.scriptURL as string | undefined;
  if (!scriptURL) return null;

  let host: string;
  try {
    host = new URL(scriptURL).hostname;
  } catch {
    return null;
  }

  if (!host || isLocalhost(host) || hostnameLooksLikeTunnelRelay(host)) {
    return null;
  }
  return host;
}

/** If `baseUrl` is loopback, swap in `metroBundlingComputerHost()` so the phone hits your Mac. */
function replaceLoopbackHostWithMetroComputer(baseUrl: string): string {
  const m = baseUrl.match(LOOPBACK_BASE_URL);
  if (!m) return baseUrl;

  const computer = metroBundlingComputerHost();
  if (!computer) return baseUrl;

  const protocol = m[1];
  const portAndPath = `${m[3] ?? ''}${m[4] ?? ''}`;
  return `${protocol}${computer}${portAndPath}`;
}

export function getPublicApiBaseUrl(): string | undefined {
  const defaultUrl = process.env.EXPO_PUBLIC_API_URL?.trim();
  const phoneLanUrl = process.env.EXPO_PUBLIC_API_LAN_URL?.trim();

  // Web: only the default (localhost = this machine’s browser).
  if (Platform.OS === 'web') {
    return defaultUrl || undefined;
  }

  // Phone/tablet: optional explicit URL to your Mac (must not be localhost on the device).
  if (phoneLanUrl) {
    const host = readUrlHostname(phoneLanUrl);
    if (host && !isLocalhost(host)) {
      return phoneLanUrl;
    }
  }

  if (!defaultUrl) return undefined;
  return replaceLoopbackHostWithMetroComputer(defaultUrl);
}
