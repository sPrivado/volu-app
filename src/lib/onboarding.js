const DEFAULT_CATEGORIES = [
  { name: "Comida", icon: "utensils", type: "expense" },
  { name: "Transporte", icon: "car", type: "expense" },
  { name: "Vivienda", icon: "home", type: "expense" },
  { name: "Salud", icon: "pill", type: "expense" },
  { name: "Ocio", icon: "party-popper", type: "expense" },
  { name: "Servicios", icon: "zap", type: "expense" },
  { name: "Streaming & Subs", icon: "tv", type: "expense" },
  { name: "Sueldo", icon: "briefcase", type: "income" },
  { name: "Freelance", icon: "laptop", type: "income" },
  { name: "Otros ingresos", icon: "wallet", type: "income" },
];

export const ONBOARDING_DISMISS_KEY = "volu_onboarding_dismissed";

/**
 * Seed default categories once for a brand-new account.
 */
export async function ensureDefaultCategories(supabase, userId) {
  if (!userId) return { seeded: false };

  const { count, error } = await supabase
    .from("categories")
    .select("id", { count: "exact", head: true });

  if (error || (count ?? 0) > 0) return { seeded: false };

  const rows = DEFAULT_CATEGORIES.map((c) => ({
    user_id: userId,
    name: c.name,
    type: c.type,
    icon: c.icon,
  }));

  const { error: insertError } = await supabase.from("categories").insert(rows);
  return { seeded: !insertError };
}

export function isOnboardingDismissed() {
  if (typeof window === "undefined") return true;
  return localStorage.getItem(ONBOARDING_DISMISS_KEY) === "1";
}

export function dismissOnboarding() {
  localStorage.setItem(ONBOARDING_DISMISS_KEY, "1");
}

/**
 * Progress for first-run checklist. Counts scoped by RLS to current user.
 */
export async function getOnboardingProgress(supabase) {
  const [cats, txs, budgets] = await Promise.all([
    supabase.from("categories").select("id", { count: "exact", head: true }),
    supabase.from("transactions").select("id", { count: "exact", head: true }),
    supabase.from("budgets").select("id", { count: "exact", head: true }),
  ]);

  return {
    hasCategories: (cats.count ?? 0) > 0,
    hasTransaction: (txs.count ?? 0) > 0,
    hasBudget: (budgets.count ?? 0) > 0,
  };
}
