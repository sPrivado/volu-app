/**
 * Map AI / free-text hints to an expense category id.
 */
export function matchExpenseCategory(suggested, categories, description = "") {
  const expenses = (categories || []).filter(
    (c) => (c.type || "expense").toLowerCase() === "expense",
  );
  if (!expenses.length) return "";

  const norm = (s) =>
    String(s || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/\p{M}/gu, "");

  const hint = `${norm(suggested)} ${norm(description)}`.trim();

  const exact = expenses.find((c) => norm(c.name) === norm(suggested));
  if (exact) return exact.id;

  const includes = expenses.find((c) => {
    const n = norm(c.name);
    const s = norm(suggested);
    return s && (n.includes(s) || s.includes(n));
  });
  if (includes) return includes.id;

  const rules = [
    [/cafe|cafeteria|restaurante|comida|almuerzo|cena|mercado|super|bar|bakery|panader/i, /aliment|comida|mercado|super/i],
    [/uber|taxi|gasolina|combustible|parking|peaje|transporte|metro|bus/i, /transport|movil|auto|gas/i],
    [/netflix|spotify|disney|hbo|prime|stream|suscrip/i, /stream|ocio|entreten/i],
    [/gym|fitnes|deporte|yoga/i, /fit|deporte|salud|bienestar/i],
    [/farmacia|medico|doctor|salud|hospital/i, /salud|farmac|medico/i],
    [/arriendo|renta|alquiler|vivienda|servicios|luz|agua|internet/i, /vivienda|hogar|servic|arriendo/i],
    [/ropa|zapato|mall|tienda/i, /ropa|compras|shopping/i],
  ];

  for (const [textRe, catRe] of rules) {
    if (textRe.test(hint)) {
      const hit = expenses.find((c) => catRe.test(norm(c.name)));
      if (hit) return hit.id;
    }
  }

  const alimentacion = expenses.find((c) => /aliment/i.test(norm(c.name)));
  return (alimentacion || expenses[0]).id;
}

export function normalizeReceiptAmount(total) {
  if (total == null || total === "") return "";
  if (typeof total === "number" && Number.isFinite(total)) {
    return String(Math.abs(total));
  }
  const only = String(total).replace(/[^\d.]/g, "");
  if (!only) return "";
  const n = parseFloat(only);
  return Number.isFinite(n) ? String(Math.abs(n)) : "";
}
