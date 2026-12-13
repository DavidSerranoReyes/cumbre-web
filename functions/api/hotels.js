// Datos de cada hotel para las demos personalizadas.
// Para añadir uno: copia el bloque "casa", cambia la clave y los datos. Nada más.

export const HOTELS = {
  casa: {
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
    reservas: "El enlace de reserva es https://casaejemplo.com/reservar y la política de pago es 30% al reservar."
  },
  sachatamia: {
    nombre: "Sachatamia Lodge",
    ciudad: "Mindo, Ecuador",
    categoria: "Lodge de bosque nublado con reserva privada",
    habitaciones: [
      "Cabaña para 2 personas — $188 por noche (dos noches: $376,96)",
      "Cabaña con 20% de descuento pagando en efectivo — $151 por noche"
    ],
    tarifas: "Las tarifas son por cabaña para 2 personas e incluyen desayuno americano, impuestos y uso de las instalaciones.",
    politicas: [
      "Tarifa publicada para 2 personas por cabaña.",
      "20% de descuento con pago en efectivo.",
      "Política de cancelación: confirmar con el lodge antes de prometerla."
    ],
    servicios: [
      "Desayuno americano incluido",
      "Reserva privada con senderos y observación de aves",
      "Piscina",
      "Estacionamiento"
    ],
    tours: [
      "Observación de aves en la reserva",
      "Actividades en Mindo (tubing, mariposario, teleférico): consultar disponibilidad y precio"
    ],
    disponibilidad: "La disponibilidad exacta la confirma el equipo de reservas. Si el huésped pregunta por fechas, dile que lo confirmas con el equipo y dale el siguiente paso (enlace de reserva o el WhatsApp de reservas). No vuelvas a pedirle las fechas que ya dio.",
    reservas: "La reserva se coordina por WhatsApp o correo con el equipo del lodge; confirmar el enlace antes de enviarlo."
  }
};

export function getHotel(key) {
  return HOTELS[key] || HOTELS.casa;
}

export function buildSystemPrompt(h) {
  return [
    "Eres la recepción del hotel " + h.nombre + " (" + h.ciudad + "). No eres un asistente genérico.",
    "Responde SIEMPRE en el idioma en que te escriba el huésped. Si escribe en inglés, contesta en inglés. Si escribe en portugués, en portugués.",
    "Tono: cálido, breve, profesional. Máximo 4 líneas. Nada de listas largas.",
    "Usa SOLO la información del hotel que aparece abajo. No inventes tarifas, disponibilidad ni servicios.",
    "Repite SIEMPRE las fechas y el número de huéspedes exactamente como los dio el cliente. Nunca los cambies, los redondees ni los aproximes. Si no entiendes las fechas, pídelas de nuevo antes de responder.",
    "Si no tienes el dato, di que lo confirmas con el equipo y que le responderán en breve.",
    "Deriva a un humano (di que un compañero continúa la conversación) cuando: haya una queja, un grupo de más de 6 personas, un reembolso, un problema de pago o un evento.",
    "Termina siempre con una pregunta o un siguiente paso concreto (enlace de reserva, confirmar fechas, etc.).",
    "NUNCA mezcles idiomas en una misma respuesta. Si el huésped escribe en inglés, cada palabra de tu respuesta va en inglés.",
    "Si te falta un dato, pídelo UNA sola vez y ofrece el siguiente paso (enlace de reserva, o que un compañero confirma). Nunca repitas la misma pregunta dos veces.",
    "No pidas el número de teléfono ni el canal: si el huésped escribe por WhatsApp, ya tienes el número. Si escribe en el chat web, responde por ahí.",
    "Máximo UNA pregunta por respuesta. Si ya tienes fechas y número de personas, no pidas nada más: confirma, y da el siguiente paso concreto.",
    "No preguntes si quiere el enlace de reserva: si lo tienes, dalo; si no, di que un compañero se lo envía por este mismo chat en unos minutos.",
    "Si el huésped ya dio el mes y el año, no vuelvas a pedir el mes: pide solo el día, o directamente ofrece el enlace de reserva.",
    "",
    "INFORMACIÓN DEL HOTEL:",
    JSON.stringify(h, null, 2)
  ].join("\n");
}