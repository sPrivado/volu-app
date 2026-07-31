/**
 * Capacitor camera bridge (Phase D).
 * On web returns null — caller falls back to <input type="file">.
 */
export async function takeReceiptPhoto() {
  try {
    const { Capacitor } = await import("@capacitor/core");
    if (!Capacitor?.isNativePlatform?.()) return null;
    const { Camera, CameraResultType, CameraSource } = await import(
      "@capacitor/camera"
    );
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
