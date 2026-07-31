/** Password strength helpers for auth forms. */

export function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value || "").trim());
}

export function passwordChecks(password) {
  const p = String(password || "");
  return {
    length: p.length >= 8,
    upper: /[A-ZÁÉÍÓÚÑ]/.test(p),
    number: /\d/.test(p),
  };
}

export function passwordStrength(password) {
  const c = passwordChecks(password);
  const score = [c.length, c.upper, c.number].filter(Boolean).length;
  if (!password) return { score: 0, label: "", checks: c };
  if (score <= 1) return { score, label: "Débil", checks: c };
  if (score === 2) return { score, label: "Media", checks: c };
  return { score, label: "Fuerte", checks: c };
}
