const UTM_KEY = "volu_utm";
const UTM_PARAMS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_content",
  "utm_term",
];

/** Capture utm_* from the current URL into sessionStorage (once per session). */
export function captureUtmFromUrl(search = window.location.search) {
  if (typeof window === "undefined") return null;
  const params = new URLSearchParams(search);
  const utm = {};
  let found = false;
  for (const key of UTM_PARAMS) {
    const v = params.get(key);
    if (v) {
      utm[key] = v;
      found = true;
    }
  }
  if (!found) return getStoredUtm();
  const payload = { ...utm, captured_at: new Date().toISOString() };
  try {
    sessionStorage.setItem(UTM_KEY, JSON.stringify(payload));
  } catch {
    /* ignore quota */
  }
  return payload;
}

export function getStoredUtm() {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(UTM_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}
