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
