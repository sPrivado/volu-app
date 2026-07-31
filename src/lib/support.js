export const SUPPORT_EMAIL = "gerenciavolu@gmail.com";

export function feedbackMailto({
  subject = "Volu beta — feedback",
  body = "Hola Volu,\n\nEstoy en la beta. Quiero comentar:\n\n",
} = {}) {
  const q = new URLSearchParams({ subject, body });
  return `mailto:${SUPPORT_EMAIL}?${q.toString()}`;
}
