// Supabase Edge Function: analyze-receipt
// Deploy: supabase functions deploy analyze-receipt
// Secret: supabase secrets set GEMINI_API_KEY=...

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.93.3";

const ALLOWED_ORIGINS = new Set([
  "https://volu-app.vercel.app",
  "http://localhost:5173",
  "http://127.0.0.1:5173",
]);

const ALLOWED_MIME = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
]);

function corsHeaders(req: Request) {
  const origin = req.headers.get("Origin") || "";
  const allow = ALLOWED_ORIGINS.has(origin) ? origin : "https://volu-app.vercel.app";
  return {
    "Access-Control-Allow-Origin": allow,
    "Access-Control-Allow-Headers":
      "authorization, x-client-info, apikey, content-type",
    Vary: "Origin",
  };
}

const MODEL_CANDIDATES = [
  "gemini-3.5-flash-lite",
  "gemini-3.1-flash-lite",
  "gemini-3.5-flash",
  "gemini-3.6-flash",
  "gemini-2.5-flash",
];

serve(async (req) => {
  const headers = corsHeaders(req);

  if (req.method === "OPTIONS") {
    return new Response("ok", { headers });
  }

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "Missing Authorization" }), {
        status: 401,
        headers: { ...headers, "Content-Type": "application/json" },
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
        headers: { ...headers, "Content-Type": "application/json" },
      });
    }

    const geminiKey = Deno.env.get("GEMINI_API_KEY");
    if (!geminiKey) {
      return new Response(
        JSON.stringify({ error: "GEMINI_API_KEY not configured" }),
        {
          status: 500,
          headers: { ...headers, "Content-Type": "application/json" },
        },
      );
    }

    const { imageBase64, mimeType } = await req.json();
    if (!imageBase64 || !mimeType) {
      return new Response(
        JSON.stringify({ error: "imageBase64 and mimeType required" }),
        {
          status: 400,
          headers: { ...headers, "Content-Type": "application/json" },
        },
      );
    }

    const normalizedMime = String(mimeType).toLowerCase().split(";")[0].trim();
    if (!ALLOWED_MIME.has(normalizedMime)) {
      return new Response(
        JSON.stringify({
          error: "Formato no soportado. Usa JPG, PNG o WebP.",
        }),
        {
          status: 415,
          headers: { ...headers, "Content-Type": "application/json" },
        },
      );
    }

    if (imageBase64.length > 5_500_000) {
      return new Response(
        JSON.stringify({
          error: "La imagen es demasiado grande. Usa una foto más liviana.",
        }),
        {
          status: 413,
          headers: { ...headers, "Content-Type": "application/json" },
        },
      );
    }

    const DAILY_LIMIT = Number(Deno.env.get("RECEIPT_DAILY_LIMIT") || "20");
    const { data: claim, error: claimError } = await supabase.rpc(
      "claim_receipt_scan",
      { p_daily_limit: DAILY_LIMIT },
    );

    if (claimError) {
      console.error("claim_receipt_scan", claimError);
      return new Response(
        JSON.stringify({
          error: "No pudimos validar el límite de escaneos. Intenta de nuevo.",
        }),
        {
          status: 500,
          headers: { ...headers, "Content-Type": "application/json" },
        },
      );
    }

    if (!claim?.ok) {
      return new Response(
        JSON.stringify({
          error:
            "Llegaste al límite diario de escaneos. Prueba mañana o registra el gasto a mano.",
        }),
        {
          status: 429,
          headers: { ...headers, "Content-Type": "application/json" },
        },
      );
    }

    const promptBody = {
      contents: [
        {
          parts: [
            {
              text: `Analiza esta factura/recibo. Responde SOLO con un JSON válido (sin markdown) con este formato: { "total": número, "descripcion": "texto corto", "fecha": "YYYY-MM-DD", "categoria_sugerida": "texto" }. Si no encuentras fecha usa hoy. Moneda: la del recibo.`,
            },
            {
              inline_data: {
                mime_type: normalizedMime === "image/jpg" ? "image/jpeg" : normalizedMime,
                data: imageBase64,
              },
            },
          ],
        },
      ],
    };

    let data = null;
    let usedModel = "";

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
            headers: { ...headers, "Content-Type": "application/json" },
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
          headers: { ...headers, "Content-Type": "application/json" },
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
          headers: { ...headers, "Content-Type": "application/json" },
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
          headers: { ...headers, "Content-Type": "application/json" },
        },
      );
    }

    return new Response(JSON.stringify({ ...result, _model: usedModel }), {
      headers: { ...headers, "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error(err);
    return new Response(
      JSON.stringify({
        error: "Algo falló al escanear. Intenta de nuevo en un momento.",
      }),
      {
        status: 500,
        headers: { ...corsHeaders(req), "Content-Type": "application/json" },
      },
    );
  }
});
