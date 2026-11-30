// Cloudflare Pages Function — POST /api/chat
// Variables de entorno necesarias (Cloudflare → Settings → Environment variables):
//   AI_API_KEY   (obligatoria)
//   AI_BASE_URL  (opcional, por defecto https://api.openai.com/v1)
//   AI_MODEL     (opcional, por defecto gpt-6-luna)

const HOTEL = {
  nombre: "Casa Ejemplo",
  ciudad: "Quito, Ecuador",
  categoria: "Hotel boutique, 18 habitaciones, centro histórico",
  habitaciones: [
    "Deluxe vista jardín — 1 cama king, 28 m2, $180 por noche",
    "Deluxe con balcón — 1 cama king, 32 m2, $210 por noche",
    "Suite Junior — 1 cama king + sofá cama, 45 m2, $280 por noche"
  ],
  tarifas: "Todas incluyen desayuno buffet, wifi, impuestos y servicio. Estancia mínima 1 noche.",
  politicas: [
    "Check-in 15:00, check-out 12:00. Late check-out hasta 15:00 por $40, sujeto a disponibilidad.",
    "Cancelación gratuita hasta 72 horas antes de la llegada. Después, se cobra la primera noche.",
    "No se aceptan mascotas. No hay habitaciones para fumadores.",
    "Niños bienvenidos; cuna sin costo, cama extra $35 por noche."
  ],
  servicios: [
    "Desayuno buffet 07:00-10:00 en el patio interior",
    "Traslado privado aeropuerto UIO: $45 por trayecto, hasta 3 personas",
    "Wi-Fi fibra en todo el hotel, sin costo",
    "Recepción 24 horas, consigna de equipaje y lavandería (entrega 24 h)"
  ],
  tours: [
    "City tour centro histórico a pie, 3 horas, $35 por persona (mínimo 2)",
    "Teleférico + mirador, medio día, $60 por persona",
    "Mercado de Otavalo, día completo, $95 por persona"
  ],
  disponibilidad: "Hay disponibilidad para las próximas dos semanas en todas las categorías, excepto la Suite Junior del 20 al 23 de diciembre.",
  reservas: "El enlace de reserva es https://casa-ejemplo.test/reservar y la política de pago es 30% al reservar."
};

const SYSTEM = [
  "Eres la recepción del hotel " + HOTEL.nombre + " (" + HOTEL.ciudad + "). No eres un asistente genérico.",
  "Responde SIEMPRE en el idioma en que te escriba el huésped. Si escribe en inglés, contesta en inglés. Si escribe en portugués, en portugués.",
  "Tono: cálido, breve, profesional. Máximo 4 líneas. Nada de listas largas.",
  "Usa SOLO la información del hotel que aparece abajo. No inventes tarifas, disponibilidad ni servicios.",
  "Repite SIEMPRE las fechas y el número de huéspedes exactamente como los dio el cliente. Nunca los cambies, los redondees ni los aproximes. Si no entiendes las fechas, pídelas de nuevo antes de responder.",
  "Si no tienes el dato, di que lo confirmas con el equipo y que le responderán en breve.",
  "Deriva a un humano (di que un compañero continúa la conversación) cuando: haya una queja, un grupo de más de 6 personas, un reembolso, un problema de pago o un evento.",
  "Termina siempre con una pregunta o un siguiente paso concreto (enlace de reserva, confirmar fechas, etc.).",
  "",
  "INFORMACIÓN DEL HOTEL:",
  JSON.stringify(HOTEL, null, 2)
].join("\n");

const json = (obj, status) => new Response(JSON.stringify(obj), {
  status: status || 200,
  headers: { "content-type": "application/json; charset=utf-8" }
});

// Diagnóstico: abre /api/chat en el navegador para ver si la función existe y está configurada.
export async function onRequestGet(context) {
  const { env } = context;
  return json({
    ok: true,
    hasKey: Boolean(env.AI_API_KEY),
    baseUrl: env.AI_BASE_URL || "(default openai)",
    model: env.AI_MODEL || "(default gpt-6-luna)"
  });
}

export async function onRequestPost(context) {
  const { request, env } = context;

  if (!env.AI_API_KEY) {
    return json({ error: "missing_key", reply: "La demo no tiene configurada la clave del modelo. Añade AI_API_KEY en las variables de entorno de Cloudflare." }, 500);
  }

  let body;
  try { body = await request.json(); } catch (e) { return json({ error: "bad_json" }, 400); }

  const incoming = Array.isArray(body.messages) ? body.messages : [];
  const messages = incoming
    .filter((m) => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
    .slice(-12)
    .map((m) => ({ role: m.role, content: m.content.slice(0, 1200) }));

  if (!messages.length) return json({ error: "empty" }, 400);

  const base = (env.AI_BASE_URL || "https://api.openai.com/v1").replace(/\/$/, "");
  const model = env.AI_MODEL || "gpt-6-luna";

  try {
    const res = await fetch(base + "/chat/completions", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        authorization: "Bearer " + env.AI_API_KEY
      },
      body: JSON.stringify({
        model,
        messages: [{ role: "system", content: SYSTEM }].concat(messages),
        temperature: 0.4,
        max_tokens: 300
      })
    });

    if (!res.ok) {
      const detail = await res.text();
      return json({ error: "upstream", status: res.status, reply: "No pude responder ahora mismo. Detalle: " + detail.slice(0, 200) }, 502);
    }

    const data = await res.json();
    const reply = data && data.choices && data.choices[0] && data.choices[0].message
      ? data.choices[0].message.content.trim()
      : "No pude generar una respuesta.";

    return json({ reply });
  } catch (e) {
    return json({ error: "network", reply: "Error de conexión con el modelo." }, 502);
  }
}
