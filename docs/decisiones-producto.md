# Decisiones de producto y costes

Registro de decisiones que afectan al alcance y al gasto. Mientras no se cierre
el MVP, no se invierte en los puntos marcados como **Aplazado**.

## Aplazado hasta cerrar el MVP

### 1. Generación de vistas frente y lado

- **Estado:** aplazado. No se usan modelos de imagen de pago.
- **Qué se haría:** generar la vista que falta de cada prenda a partir de su
  recorte (por ejemplo, con `gpt-image-2.5-flare` por `v1/images/edits`).
- **Por qué se aplaza:** el modelo cobra $30 por millón de tokens de salida y
  no tenemos un precio por imagen medido. Además, inventar un ángulo que no
  aparece en la foto no es fiable en prendas complejas.
- **Preparación ya hecha:** cada prenda tiene carpeta propia
  (`closet/{userId}/{itemId}/`) con las ranuras `front.png` y `side.png`.
  La ranura libre queda vacía hasta que exista generación.

### 2. Eliminación de fondo (fondo transparente)

- **Estado:** aplazado. Los recortes conservan el fondo de la foto.
- **Opciones futuras:** modelo de pago con alfa nativo (Nano Banana 3, sin
  capa gratuita) o eliminación de fondo gratuita en el servidor.
- **Por qué se aplaza:** la calidad de los recortes se acepta temporalmente.

### 3. Modelo de detección de prendas

- **Estado:** provisional. Por defecto `AI_PROVIDER=openai` con
  `gpt-6-luna` (bajo coste). Gemini (`AI_PROVIDER=gemini`) queda disponible
  pero requiere saldo prepagado.
- **Pendiente:** cuando el modelo mejore, se cambia la variable de entorno y se
  revisan las cajas delimitadoras con fotos reales. Si `gpt-6-luna` localiza mal,
  `gpt-6.1-terra` es la alternativa, unas diez veces más cara.

## Decisiones vigentes

- **Imágenes privadas.** El bucket es privado. La app nunca recibe claves de
  acceso; las lecturas usan enlaces firmados de una hora generados en el servidor.
- **Se guardan claves, no enlaces.** Los enlaces firmados caducan, así que la
  base de datos guarda la clave del objeto y las respuestas de la API generan
  un enlace nuevo.
- **Productos sin catálogo.** `product_id` queda en `null` hasta que exista un
  catálogo contra el que hacer coincidencias.
- **Ranura por vista detectada.** El recorte de una prenda va a la ranura de la
  vista que se detectó en la foto (`front` o `side`).
- **Prendas anteriores.** Las prendas guardadas antes de la migración 0002
  conservan su clave original; solo las nuevas usan la carpeta por prenda.
