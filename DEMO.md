# Demo de la recepción automática

La página /demo.html es pública (noindex) y muestra un chat que responde como la
recepción del hotel de ejemplo. Sirve para grabar el video de 60 segundos y para que
un gerente lo pruebe desde su teléfono.

## Cómo funciona

    demo.html  ──POST /api/chat──▶  functions/api/chat.js  ──▶  API del modelo
                                        │
                                        └── system prompt + datos del hotel

La clave de API nunca está en el HTML: vive en una variable de entorno de Cloudflare.
Si estuviera en el navegador, cualquiera podría copiarla y gastar tu crédito.

## Configurar (una vez)

1. Cloudflare → Workers & Pages → proyecto cumbre-web → Settings → Variables and Secrets.
2. Agrega:
   - AI_API_KEY → tu clave (márcala como Secret).
   - AI_BASE_URL → opcional. Por defecto https://api.openai.com/v1. Si usas DeepSeek: https://api.deepseek.com/v1
   - AI_MODEL → opcional. Por defecto gpt-6-luna. Para DeepSeek: deepseek-flash
3. Guarda y vuelve a desplegar (cualquier push lo hace).

## Probar en local

    npx wrangler pages dev web --compatibility-date=2026-11-01

Si no tienes la clave en local, crea un archivo .dev.vars en la carpeta web con:

    AI_API_KEY=sk-...

## Cambiar los datos del hotel

Todo está en functions/api/chat.js, en el objeto HOTEL: habitaciones, tarifas,
políticas, servicios, tours y disponibilidad. Edita ahí y el prompt se actualiza solo.

Para un cliente real, cambia también el nombre y el enlace de reserva, y sube la
disponibilidad desde su PMS o desde una hoja de cálculo.

## Reglas del prompt (por qué está escrito así)

- Responde en el idioma del huésped: es la demostración del producto.
- Máximo 4 líneas: una respuesta larga en WhatsApp no se lee.
- No inventa disponibilidad: si no tiene el dato, lo dice. Eso protege la venta.
- Deriva a humano en quejas, grupos grandes, pagos y reembolsos.
- Siempre termina con una pregunta o un siguiente paso.

## Costo

Una conversación de 8 mensajes ronda los 4.000 tokens de entrada y 900 de salida:
menos de un centavo con un modelo barato. Doscientas conversaciones de demo cuestan
alrededor de un dólar.

## Añadir un hotel nuevo (5 minutos)

1. Abre `functions/api/hotels.js`.
2. Copia el bloque `casa` completo.
3. Pégalo debajo, cambia la clave (ej. `terrazas`) y rellena los datos reales.
4. Listo: el hotel queda disponible en `cumbrehq.com/demo?h=terrazas`.

No hay que tocar el motor ni el prompt. El nombre en la cabecera del chat y el título de la
página se actualizan solos.

### Qué datos pedirle al hotel

- Tarifas por categoría de habitación (con impuestos o sin ellos, y si incluyen desayuno).
- Políticas: check-in, check-out, cancelación, mascotas, niños.
- Servicios: traslados, desayuno, estacionamiento, spa.
- Tours o experiencias que vendan, con precio.
- Disponibilidad de las próximas semanas, si la pueden dar.
- Enlace de reserva y política de pago.
