import { supabase } from "./supabase";

export const checkAndProcessRecurring = async () => {
  const today = new Date();
  const currentDay = today.getDate();
  const currentMonth = today.getMonth();
  const currentYear = today.getFullYear();

  // 1. Obtener reglas recurrentes del usuario
  const { data: rules, error } = await supabase
    .from("recurring_transactions")
    .select("*");

  if (error || !rules) return { processed: 0 };

  let processedCount = 0;

  for (const rule of rules) {
    // Analizar la última vez que se procesó
    const lastDate = rule.last_processed_date
      ? new Date(rule.last_processed_date + "T00:00:00")
      : null;

    // Si nunca se procesó, o si el mes de la última vez es menor al actual
    // Y si hoy es igual o después del día de pago programado
    let shouldRun = false;

    if (!lastDate) {
      // Es nuevo y hoy ya pasó el día de cobro
      if (currentDay >= rule.day_of_month) shouldRun = true;
    } else {
      // Ya se cobró antes. Verificamos si ya estamos en un mes nuevo
      // y si ya pasó el día de cobro de este mes.
      const lastMonth = lastDate.getMonth();
      const lastYear = lastDate.getFullYear();

      // Si estamos en un mes futuro (o año futuro)
      if (
        currentYear > lastYear ||
        (currentYear === lastYear && currentMonth > lastMonth)
      ) {
        if (currentDay >= rule.day_of_month) {
          shouldRun = true;
        }
      }
    }

    if (shouldRun) {
      // A. Crear la transacción real
      // Construimos la fecha de este mes (ej: 2026-02-15)
      const transactionDate = new Date(
        currentYear,
        currentMonth,
        rule.day_of_month,
      );
      // Ajuste para formato YYYY-MM-DD
      const dateString = transactionDate.toISOString().split("T")[0];

      const { error: insertError } = await supabase
        .from("transactions")
        .insert([
          {
            user_id: rule.user_id,
            amount: rule.amount,
            description: rule.description + " (Automático)",
            category_id: rule.category_id,
            date: dateString,
          },
        ]);

      if (!insertError) {
        // B. Actualizar la fecha de último proceso para que no se repita hoy
        await supabase
          .from("recurring_transactions")
          .update({ last_processed_date: dateString })
          .eq("id", rule.id);

        processedCount++;
      }
    }
  }

  return { processed: processedCount };
};
