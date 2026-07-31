/**
 * Capacitor camera bridge (native apps only).
 * On web PWA this always returns null — use <input capture> instead.
 */
export async function takeReceiptPhoto() {
  try {
    const cap = typeof window !== "undefined" ? window.Capacitor : null;
    if (!cap?.isNativePlatform?.()) return null;

    // Optional native dependency — ignored by the web bundler.
    const cameraMod = await import(
      /* @vite-ignore */ "@capacitor/camera"
    );
    const { Camera, CameraResultType, CameraSource } = cameraMod;
    const photo = await Camera.getPhoto({
      quality: 80,
      resultType: CameraResultType.DataUrl,
      source: CameraSource.Prompt,
    });
    if (!photo?.dataUrl) return null;
    const [meta, data] = photo.dataUrl.split(",");
    const mimeType = meta.match(/data:(.*);base64/)?.[1] || "image/jpeg";
    return { base64: data, mimeType };
  } catch {
    return null;
  }
}
