// Cloudflare Pages Function — /api/chat
// Variables de entorno (Cloudflare → Settings → Environment variables):
//   AI_API_KEY   (obligatoria)
//   AI_BASE_URL  (opcional, por defecto https://api.openai.com/v1)
//   AI_MODEL     (opcional, por defecto gpt-6-luna)
//
// Un hotel nuevo se agrega en hotels.js. Se usa con ?h=clave (ej: /demo?h=terrazas)

import { getHotel, buildSystemPrompt } from "./hotels.js";

const json = (obj, status) => new Response(JSON.stringify(obj), {
  status: status || 200,
  headers: { "content-type": "application/json; charset=utf-8" }
});

// Diagnóstico y nombre del hotel para la cabecera del chat
export async function onRequestGet(context) {
  const { request, env } = context;
  const key = new URL(request.url).searchParams.get("h") || "casa";
  const h = getHotel(key);
  return json({
    ok: true,
    hasKey: Boolean(env.AI_API_KEY),
    baseUrl: env.AI_BASE_URL || "(default openai)",
    model: env.AI_MODEL || "(default gpt-6-luna)",
    hotel: { key, nombre: h.nombre, ciudad: h.ciudad }
  });
}

export async function onRequestPost(context) {
  const { request, env } = context;

  if (!env.AI_API_KEY) {
    return json({ error: "missing_key", reply: "La demo no tiene configurada la clave del modelo. Añade AI_API_KEY en las variables de entorno de Cloudflare." }, 500);
  }

  let body;
  try { body = await request.json(); } catch (e) { return json({ error: "bad_json" }, 400); }

  const hotel = getHotel(body.hotel || "casa");
  const incoming = Array.isArray(body.messages) ? body.messages : [];
  const messages = incoming
    .filter((m) => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
    .slice(-12)
    .map((m) => ({ role: m.role, content: m.content.slice(0, 1200) }));

  if (!messages.length) return json({ error: "empty" }, 400);

  // Refuerzo determinista del idioma: el modelo pequeño tiende a volver al español
  const lastUser = messages.filter((m) => m.role === "user").slice(-1)[0];
  let langLine = "";
  if (lastUser) {
    const t = lastUser.content;
    const esSpanish = /[áéíóúñ¿¡]/i.test(t) ||
      /\b(hola|gracias|disponibilidad|habitaci[oó]n|precio|noche|noches|fecha|fechas|para|quiero|tienen|hay|cu[aá]nto|personas)\b/i.test(t);
    langLine = esSpanish
      ? "IDIOMA OBLIGATORIO: el huésped escribe en ESPAÑOL. Toda la respuesta en español."
      : "IDIOMA OBLIGATORIO: el huésped escribe en INGLÉS. Toda la respuesta en inglés, sin una sola palabra en español.";
  }

  const base = (env.AI_BASE_URL || "https://api.openai.com/v1").replace(/\/$/, "");
  const model = env.AI_MODEL || "gpt-6-luna";

  const system = buildSystemPrompt(hotel) + "\n\n" + langLine;

  async function callModel(extra) {
    const res = await fetch(base + "/chat/completions", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        authorization: "Bearer " + env.AI_API_KEY
      },
      body: JSON.stringify({
        model,
        messages: [{ role: "system", content: system + (extra ? "\n\n" + extra : "") }].concat(messages),
        temperature: 0.4,
        max_tokens: 300
      })
    });
    if (!res.ok) {
      const detail = await res.text();
      const err = new Error("upstream " + res.status + ": " + detail.slice(0, 200));
      err.detail = detail.slice(0, 200);
      throw err;
    }
    const data = await res.json();
    return data && data.choices && data.choices[0] && data.choices[0].message
      ? data.choices[0].message.content.trim()
      : "No pude generar una respuesta.";
  }

  // Detecta si una respuesta en inglés salió en español (los modelos pequeños derivan)
  const looksSpanish = (t) => (t.match(/\b(el|la|los|las|para|con|una|que|disponibilidad|noche|noches|gracias|hola|podemos|habitaci[oó]n|fecha|precio|s[ií]|del|por)\b/gi) || []).length >= 3;

  try {
    let reply = await callModel("");
    if (lastUser && !/[áéíóúñ¿¡]/i.test(lastUser.content) && looksSpanish(reply)) {
      try {
        const retry = await callModel("CORRECCIÓN OBLIGATORIA: tu respuesta anterior salió en español. Reescríbela COMPLETA en inglés, sin una sola palabra en español.");
        if (retry && !looksSpanish(retry)) reply = retry;
      } catch (e) { /* si falla el reintento, se devuelve la primera */ }
    }
    return json({ reply });
  } catch (e) {
    return json({ error: "network", reply: "Error de conexión con el modelo. " + (e.detail || "") }, 502);
  }
}
