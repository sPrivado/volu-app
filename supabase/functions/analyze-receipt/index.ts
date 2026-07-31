// Supabase Edge Function: analyze-receipt
// Deploy: supabase functions deploy analyze-receipt
// Secret: supabase secrets set GEMINI_API_KEY=...
// Free tier only — no billing required.

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.93.3";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

// Prefer models still open to new free-tier users (July 2026).
const MODEL_CANDIDATES = [
  "gemini-3.5-flash-lite",
  "gemini-3.1-flash-lite",
  "gemini-3.5-flash",
  "gemini-3.6-flash",
  "gemini-2.5-flash",
];

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "Missing Authorization" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_ANON_KEY") ?? "",
      { global: { headers: { Authorization: authHeader } } },
    );

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const geminiKey = Deno.env.get("GEMINI_API_KEY");
    if (!geminiKey) {
      return new Response(
        JSON.stringify({ error: "GEMINI_API_KEY not configured" }),
        {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        },
      );
    }

    const { imageBase64, mimeType } = await req.json();
    if (!imageBase64 || !mimeType) {
      return new Response(
        JSON.stringify({ error: "imageBase64 and mimeType required" }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        },
      );
    }

    // ~4MB base64 ≈ large phone photo; reject bigger payloads early
    if (imageBase64.length > 5_500_000) {
      return new Response(
        JSON.stringify({
          error: "La imagen es demasiado grande. Usa una foto más liviana.",
        }),
        {
          status: 413,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        },
      );
    }

    const DAILY_LIMIT = Number(Deno.env.get("RECEIPT_DAILY_LIMIT") || "20");
    const dayStart = new Date();
    dayStart.setUTCHours(0, 0, 0, 0);
    const { count: scanCount, error: countError } = await supabase
      .from("receipt_scans")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id)
      .gte("created_at", dayStart.toISOString());

    if (!countError && (scanCount ?? 0) >= DAILY_LIMIT) {
      return new Response(
        JSON.stringify({
          error:
            "Llegaste al límite diario de escaneos. Prueba mañana o registra el gasto a mano.",
        }),
        {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        },
      );
    }

    await supabase.from("receipt_scans").insert({ user_id: user.id });

    const promptBody = {
      contents: [
        {
          parts: [
            {
              text: `Analiza esta factura/recibo. Responde SOLO con un JSON válido (sin markdown) con este formato: { "total": número, "descripcion": "texto corto", "fecha": "YYYY-MM-DD", "categoria_sugerida": "texto" }. Si no encuentras fecha usa hoy. Moneda: la del recibo.`,
            },
            { inline_data: { mime_type: mimeType, data: imageBase64 } },
          ],
        },
      ],
    };

    let data = null;
    let usedModel = "";
    const attempts = [];

    for (const model of MODEL_CANDIDATES) {
      const geminiRes = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${geminiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(promptBody),
        },
      );

      if (geminiRes.ok) {
        data = await geminiRes.json();
        usedModel = model;
        break;
      }

      let geminiDetail = "";
      try {
        const errBody = await geminiRes.json();
        geminiDetail = errBody?.error?.message || JSON.stringify(errBody);
      } catch {
        geminiDetail = await geminiRes.text();
      }

      attempts.push({ model, status: geminiRes.status, detail: geminiDetail });

      // Try next model if unavailable / not for new users / not found
      const retryable =
        geminiRes.status === 404 ||
        /no longer available|not found|not supported/i.test(geminiDetail);
      if (!retryable) {
        const status = geminiRes.status === 429 ? 429 : 502;
        return new Response(
          JSON.stringify({
            error:
              geminiRes.status === 429
                ? "El escaneo está temporalmente saturado. Espera un minuto o registra el gasto a mano."
                : "No pudimos leer el recibo ahora. Intenta de nuevo o regístralo a mano.",
          }),
          {
            status,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          },
        );
      }
    }

    if (!data) {
      return new Response(
        JSON.stringify({
          error:
            "El escaneo no está disponible en este momento. Registra el gasto a mano.",
        }),
        {
          status: 503,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        },
      );
    }

    if (!data.candidates?.length) {
      return new Response(
        JSON.stringify({
          error: "No pudimos entender la imagen. Prueba con otra foto más clara.",
        }),
        {
          status: 422,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        },
      );
    }

    const textResponse = data.candidates[0].content.parts[0].text;
    const jsonString = textResponse.replace(/```json|```/g, "").trim();
    let result;
    try {
      result = JSON.parse(jsonString);
    } catch {
      return new Response(
        JSON.stringify({
          error: "No pudimos interpretar el recibo. Intenta otra foto.",
        }),
        {
          status: 422,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        },
      );
    }

    return new Response(JSON.stringify({ ...result, _model: usedModel }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    return new Response(
      JSON.stringify({
        error: "Algo falló al escanear. Intenta de nuevo en un momento.",
      }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      },
    );
  }
});
