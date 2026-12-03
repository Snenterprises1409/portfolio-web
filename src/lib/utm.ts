const UTM_STORAGE_KEY = "sn_utm_params";
const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"] as const;

export type UtmKey = (typeof UTM_KEYS)[number];
export type UtmParams = Partial<Record<UtmKey | "landing_path" | "referrer", string>>;

export function extractUtmParams(search: string, pathname?: string, referrer?: string): UtmParams {
  const params = new URLSearchParams(search);
  const captured: UtmParams = {};

  for (const key of UTM_KEYS) {
    const value = params.get(key)?.trim();
    if (value) captured[key] = value.slice(0, 120);
  }

  if (Object.keys(captured).length > 0) {
    if (pathname) captured.landing_path = pathname.slice(0, 200);
    if (referrer) captured.referrer = referrer.slice(0, 300);
  }

  return captured;
}

export function captureUtmFromWindow(): UtmParams {
  if (typeof window === "undefined") return {};
  try {
    const captured = extractUtmParams(
      window.location.search,
      window.location.pathname,
      document.referrer || undefined,
    );
    if (Object.keys(captured).length > 0) {
      window.sessionStorage.setItem(UTM_STORAGE_KEY, JSON.stringify(captured));
      return captured;
    }
    return getStoredUtm();
  } catch {
    return {};
  }
}

export function getStoredUtm(): UtmParams {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.sessionStorage.getItem(UTM_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== "object") return {};
    const result: UtmParams = {};
    for (const [key, value] of Object.entries(parsed)) {
      if (typeof value === "string" && value.trim()) {
        result[key as keyof UtmParams] = value.trim();
      }
    }
    return result;
  } catch {
    return {};
  }
}
