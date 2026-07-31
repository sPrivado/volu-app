/** Resolve a human name from Supabase auth user metadata. */
export function getUserDisplayName(user) {
  if (!user) return "";
  const meta = user.user_metadata || {};
  const combined = [meta.first_name, meta.last_name]
    .map((s) => (s || "").trim())
    .filter(Boolean)
    .join(" ");
  return (
    (meta.display_name || "").trim() ||
    (meta.full_name || "").trim() ||
    combined ||
    user.email?.split("@")[0] ||
    ""
  );
}
