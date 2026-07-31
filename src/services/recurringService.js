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
  if (rule.next_due_date) {
    const d = new Date(rule.next_due_date + "T12:00:00");
    if (!Number.isNaN(d.getTime())) return Math.min(d.getDate(), 28);
  }
  if (rule.created_at) {
    const d = new Date(rule.created_at);
    if (!Number.isNaN(d.getTime())) return Math.min(d.getDate(), 28);
  }
  return null;
}

function shouldRunThisPeriod(rule, dayOfMonth, today) {
  const currentDay = today.getDate();
  const currentMonth = today.getMonth();
  const currentYear = today.getFullYear();

  if (currentDay < dayOfMonth) return false;

  const lastDate = rule.last_processed_date
    ? new Date(rule.last_processed_date + "T12:00:00")
    : null;

  if (!lastDate || Number.isNaN(lastDate.getTime())) return true;

  const lastMonth = lastDate.getMonth();
  const lastYear = lastDate.getFullYear();

  return (
    currentYear > lastYear ||
    (currentYear === lastYear && currentMonth > lastMonth)
  );
}

export const checkAndProcessRecurring = async () => {
  const today = new Date();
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
    if (!shouldRunThisPeriod(rule, dayOfMonth, today)) continue;

    const dateString = toLocalISODate(currentYear, currentMonth, dayOfMonth);

    const { data: claimed, error: claimError } = await supabase.rpc(
      "claim_recurring_run",
      {
        p_rule_id: rule.id,
        p_period_date: dateString,
      },
    );

    if (claimError) {
      console.error("claim_recurring_run:", claimError.message);
      continue;
    }

    if (claimed) processedCount++;
  }

  return { processed: processedCount };
};

/** Soft tip: how many recurring rules fall on today's calendar day (1–28). */
export async function countRecurringDueToday() {
  const today = new Date();
  const day = Math.min(today.getDate(), 28);

  const { data: rules, error } = await supabase
    .from("recurring_transactions")
    .select("id, day_of_month, next_due_date, created_at");

  if (error || !rules?.length) return 0;

  return rules.filter((rule) => resolveDayOfMonth(rule) === day).length;
}
