export const CURRENCY_KEY = "volu_display_currency";

export const CURRENCY_SYMBOLS = {
  USD: "$",
  EUR: "€",
  COP: "$",
  MXN: "$",
};

export function getDisplayCurrency(fallback = "COP") {
  if (typeof window === "undefined") return fallback;
  return localStorage.getItem(CURRENCY_KEY) || fallback;
}

export function setDisplayCurrency(code) {
  localStorage.setItem(CURRENCY_KEY, code);
}

export function getCurrencySymbol(code) {
  const currency = code || getDisplayCurrency();
  return CURRENCY_SYMBOLS[currency] || "$";
}

export function formatMoney(amount, currency, locale = "es-CO") {
  const code = currency || getDisplayCurrency();
  try {
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency: code,
      maximumFractionDigits: code === "COP" ? 0 : 2,
    }).format(amount || 0);
  } catch {
    return `${getCurrencySymbol(code)} ${Number(amount || 0).toLocaleString(locale)}`;
  }
}
