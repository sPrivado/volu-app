import { supabase } from "./supabase";

function toLocalISODate(year, monthIndex, day) {
  const d = Math.min(Math.max(day, 1), 28);
  const m = String(monthIndex + 1).padStart(2, "0");
  const dd = String(d).padStart(2, "0");
  return `${year}-${m}-${dd}`;
}

function resolveDayOfMonth(rule) {
  if (rule.day_of_month != null && rule.day_of_month !== "") {
    const n = Number(rule.day_of_month);
    if (!Number.isNaN(n) && n >= 1 && n <= 31) return Math.min(n, 28);
  }
  // Legacy: next_due_date
  if (rule.next_due_date) {
    const d = new Date(rule.next_due_date + "T12:00:00");
    if (!Number.isNaN(d.getTime())) return Math.min(d.getDate(), 28);
  }
  // Legacy: frequency monthly without day — use created_at day if present
  if (rule.created_at) {
    const d = new Date(rule.created_at);
    if (!Number.isNaN(d.getTime())) return Math.min(d.getDate(), 28);
  }
  return null;
}

export const checkAndProcessRecurring = async () => {
  const today = new Date();
  const currentDay = today.getDate();
  const currentMonth = today.getMonth();
  const currentYear = today.getFullYear();

  const { data: rules, error } = await supabase
    .from("recurring_transactions")
    .select("*");

  if (error) {
    console.error("recurring_transactions:", error.message);
    return { processed: 0, error: error.message };
  }
  if (!rules?.length) return { processed: 0 };

  let processedCount = 0;

  for (const rule of rules) {
    const dayOfMonth = resolveDayOfMonth(rule);
    if (!dayOfMonth) continue;

    const lastDate = rule.last_processed_date
      ? new Date(rule.last_processed_date + "T12:00:00")
      : null;

    let shouldRun = false;

    if (!lastDate || Number.isNaN(lastDate.getTime())) {
      if (currentDay >= dayOfMonth) shouldRun = true;
    } else {
      const lastMonth = lastDate.getMonth();
      const lastYear = lastDate.getFullYear();

      if (
        currentYear > lastYear ||
        (currentYear === lastYear && currentMonth > lastMonth)
      ) {
        if (currentDay >= dayOfMonth) shouldRun = true;
      }
    }

    if (!shouldRun) continue;

    const dateString = toLocalISODate(currentYear, currentMonth, dayOfMonth);

    const { error: insertError } = await supabase.from("transactions").insert([
      {
        user_id: rule.user_id,
        amount: rule.amount,
        description: `${rule.description} (Automático)`,
        category_id: rule.category_id,
        date: dateString,
      },
    ]);

    if (insertError) {
      console.error("recurring insert:", insertError.message);
      continue;
    }

    // Backfill day_of_month for legacy rows; ignore if column missing
    const { error: updateError } = await supabase
      .from("recurring_transactions")
      .update({
        last_processed_date: dateString,
        day_of_month: dayOfMonth,
      })
      .eq("id", rule.id);

    if (updateError) {
      // Fallback: only last_processed_date (legacy schema without day_of_month)
      await supabase
        .from("recurring_transactions")
        .update({ last_processed_date: dateString })
        .eq("id", rule.id);
    }

    processedCount++;
  }

  return { processed: processedCount };
};
