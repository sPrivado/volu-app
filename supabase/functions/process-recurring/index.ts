// Supabase Edge Function: process-recurring
// Runs daily via Cron. Uses service role to process all users.
//
// Deploy:
//   npx supabase functions deploy process-recurring --no-verify-jwt
// Secrets (optional extra lock):
//   npx supabase secrets set CRON_SECRET=un_string_largo_aleatorio
//
// Schedule (SQL Editor) — see docs/recurring-cron.md

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.93.3";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-cron-secret",
};

function toLocalISODate(year: number, monthIndex: number, day: number) {
  const d = Math.min(Math.max(day, 1), 28);
  const m = String(monthIndex + 1).padStart(2, "0");
  const dd = String(d).padStart(2, "0");
  return `${year}-${m}-${dd}`;
}

function resolveDayOfMonth(rule: Record<string, unknown>): number | null {
  const raw = rule.day_of_month;
  if (raw != null && raw !== "") {
    const n = Number(raw);
    if (!Number.isNaN(n) && n >= 1 && n <= 31) return Math.min(n, 28);
  }
  if (typeof rule.next_due_date === "string" && rule.next_due_date) {
    const d = new Date(rule.next_due_date + "T12:00:00");
    if (!Number.isNaN(d.getTime())) return Math.min(d.getDate(), 28);
  }
  if (typeof rule.created_at === "string" && rule.created_at) {
    const d = new Date(rule.created_at);
    if (!Number.isNaN(d.getTime())) return Math.min(d.getDate(), 28);
  }
  return null;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    // CRON_SECRET is required in production — never leave this endpoint open.
    const cronSecret = Deno.env.get("CRON_SECRET");
    if (!cronSecret) {
      return new Response(
        JSON.stringify({ error: "CRON_SECRET not configured" }),
        {
          status: 503,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        },
      );
    }
    const header =
      req.headers.get("x-cron-secret") ||
      req.headers.get("Authorization")?.replace(/^Bearer\s+/i, "");
    if (header !== cronSecret) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
    if (!supabaseUrl || !serviceKey) {
      return new Response(
        JSON.stringify({ error: "Missing Supabase service env" }),
        {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        },
      );
    }

    const supabase = createClient(supabaseUrl, serviceKey);

    const today = new Date();
    const currentDay = today.getDate();
    const currentMonth = today.getMonth();
    const currentYear = today.getFullYear();

    const { data: rules, error } = await supabase
      .from("recurring_transactions")
      .select("*");

    if (error) {
      return new Response(JSON.stringify({ error: error.message }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    let processed = 0;
    const errors: string[] = [];

    for (const rule of rules || []) {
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

      const dateString = toLocalISODate(
        currentYear,
        currentMonth,
        dayOfMonth,
      );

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
        errors.push(`${rule.id}: ${insertError.message}`);
        continue;
      }

      const { error: updateError } = await supabase
        .from("recurring_transactions")
        .update({
          last_processed_date: dateString,
          day_of_month: dayOfMonth,
        })
        .eq("id", rule.id);

      if (updateError) {
        await supabase
          .from("recurring_transactions")
          .update({ last_processed_date: dateString })
          .eq("id", rule.id);
      }

      processed++;
    }

    return new Response(
      JSON.stringify({
        ok: true,
        processed,
        checked: rules?.length ?? 0,
        errors: errors.length ? errors : undefined,
        at: new Date().toISOString(),
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      },
    );
  } catch (err) {
    return new Response(
      JSON.stringify({ error: (err as Error).message || "Unexpected" }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      },
    );
  }
});
