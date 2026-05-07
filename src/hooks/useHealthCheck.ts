import { useEffect, useState } from 'react';

import { fetchHealth } from '@/api/health';
import { getPublicApiBaseUrl } from '@/config/env';

const FAIL_HINT =
  'Checks:\n' +
  '• Nest running on port 3001 (listen 0.0.0.0).\n' +
  '• EXPO_PUBLIC_API_LAN_URL = Wi‑Fi IP of this Mac (run `npm run env:lan`). Same Wi‑Fi as the phone; not guest Wi‑Fi if AP isolation is on.\n' +
  '• macOS Firewall: allow incoming for Node.\n' +
  '• In phone Chrome open: http://<that-ip>:3001/health — if it fails, the phone cannot reach your Mac yet.\n' +
  '• Android + USB: `npm run android:reverse-api` then set EXPO_PUBLIC_API_LAN_URL=http://127.0.0.1:3001 and reload.';

export function useHealthCheck() {
  const base = getPublicApiBaseUrl();
  const [status, setStatus] = useState<string | null>(null);

  useEffect(() => {
    if (!base) return;
    let cancelled = false;
    fetchHealth()
      .then((data) => {
        if (cancelled) return;
        setStatus(data.status === 'ok' ? 'Backend OK' : JSON.stringify(data));
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        const detail = err instanceof Error ? err.message : 'Network error';
        setStatus(`Cannot reach backend (${detail}).\n\n${FAIL_HINT}`);
      });
    return () => {
      cancelled = true;
    };
  }, [base]);

  return { apiBaseUrl: base, status };
}
