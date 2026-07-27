import { supabase } from "./supabase";

export const checkAndProcessRecurring = async () => {
  const today = new Date();
  const currentDay = today.getDate();
  const currentMonth = today.getMonth();
  const currentYear = today.getFullYear();

  const { data: rules, error } = await supabase
    .from("recurring_transactions")
    .select("*");

  if (error || !rules) return { processed: 0 };

  let processedCount = 0;

  for (const rule of rules) {
    const dayOfMonth =
      rule.day_of_month ||
      (rule.next_due_date
        ? new Date(rule.next_due_date + "T00:00:00").getDate()
        : null);

    if (!dayOfMonth) continue;

    const lastDate = rule.last_processed_date
      ? new Date(rule.last_processed_date + "T00:00:00")
      : null;

    let shouldRun = false;

    if (!lastDate) {
      if (currentDay >= dayOfMonth) shouldRun = true;
    } else {
      const lastMonth = lastDate.getMonth();
      const lastYear = lastDate.getFullYear();

      if (
        currentYear > lastYear ||
        (currentYear === lastYear && currentMonth > lastMonth)
      ) {
        if (currentDay >= dayOfMonth) {
          shouldRun = true;
        }
      }
    }

    if (shouldRun) {
      const transactionDate = new Date(
        currentYear,
        currentMonth,
        Math.min(dayOfMonth, 28),
      );
      const dateString = transactionDate.toISOString().split("T")[0];

      const { error: insertError } = await supabase
        .from("transactions")
        .insert([
          {
            user_id: rule.user_id,
            amount: rule.amount,
            description: `${rule.description} (Automático)`,
            category_id: rule.category_id,
            date: dateString,
          },
        ]);

      if (!insertError) {
        await supabase
          .from("recurring_transactions")
          .update({
            last_processed_date: dateString,
            day_of_month: dayOfMonth,
          })
          .eq("id", rule.id);

        processedCount++;
      }
    }
  }

  return { processed: processedCount };
};
