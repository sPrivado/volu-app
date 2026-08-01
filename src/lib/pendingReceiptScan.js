const KEY = "volu_pending_receipt_scan";

export function stashPendingReceiptScan({ base64, mimeType }) {
  sessionStorage.setItem(
    KEY,
    JSON.stringify({
      base64,
      mimeType: mimeType || "image/jpeg",
      at: Date.now(),
    }),
  );
}

export function consumePendingReceiptScan(maxAgeMs = 5 * 60 * 1000) {
  const raw = sessionStorage.getItem(KEY);
  if (!raw) return null;
  sessionStorage.removeItem(KEY);
  try {
    const parsed = JSON.parse(raw);
    if (!parsed?.base64) return null;
    if (parsed.at && Date.now() - parsed.at > maxAgeMs) return null;
    return {
      base64: parsed.base64,
      mimeType: parsed.mimeType || "image/jpeg",
    };
  } catch {
    return null;
  }
}
