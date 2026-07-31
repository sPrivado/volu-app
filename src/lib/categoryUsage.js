/** Rank categories by how often the user has used them (most used first). */
export function sortCategoriesByUsage(categories, transactions) {
  const counts = new Map();
  for (const t of transactions || []) {
    if (!t?.category_id) continue;
    counts.set(t.category_id, (counts.get(t.category_id) || 0) + 1);
  }
  return [...(categories || [])].sort((a, b) => {
    const diff = (counts.get(b.id) || 0) - (counts.get(a.id) || 0);
    if (diff !== 0) return diff;
    return String(a.name || "").localeCompare(String(b.name || ""), "es");
  });
}
