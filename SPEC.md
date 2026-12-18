# Especificación técnica: La Correspondencia de Santa

## 1. Objetivo

**La Correspondencia de Santa** es una aplicación web navideña interactiva donde cualquier persona puede escribir su carta a Santa Claus indicando su nombre, ciudad y mensaje, y recibir de inmediato una respuesta en formato de postal navideña desde el Polo Norte, además de consultar las cartas enviadas recientemente.

La aplicación está diseñada desde el inicio con una arquitectura limpia y lista para contenerizarse y desplegarse en **Google Cloud Run**.

---

## 2. Stack técnico

- **Framework:** Next.js `16.5.1` (App Router, `output: "standalone"`)
- **Lenguaje:** TypeScript (`^5`)
- **UI y Estilos:** React `19.3.1`, Tailwind CSS `4.3.3` (`@tailwindcss/turbopack`), CSS puro para textura de papel antiguo, nieve animada en GPU y borde tipo sello postal
- **Validación y lógica de servidor:** Route Handlers de Next.js (`src/app/api/carta/route.ts`)
- **Contenedorización y despliegue:** Docker multi-etapa (`node:22-alpine`), puerto `8080`, `HOSTNAME="0.0.0.0"`, preparado para Google Cloud Run

---

## 3. Funcionalidades

### Formulario de envío
- Ubicado en el panel izquierdo de la interfaz principal (`src/app/page.tsx`).
- Incluye 3 campos obligatorios:
  - **Tu nombre** (`maxLength={80}`).
  - **Tu ciudad** (`maxLength={80}`).
  - **Tu carta para Santa** (`textarea` con límite de **500 caracteres** y contador en tiempo real `X / 500`).
- **Chips de sugerencias rápidas:** botones predefinidos (*Deseo familiar*, *Saludo a Rodolfo*, *Agradecer el año*, *Regalo especial*) que rellenan o complementan el texto de la carta respetando el límite de 500 caracteres.
- Botón **"Enviar carta al Polo Norte"** con estado deshabilitado durante el envío y validación en cliente y servidor.

### Postal de Santa
- Ubicada en la primera pestaña (**"Postal de Santa"**) del buzón postal navideño en el panel derecho.
- Durante el envío muestra el estado de carga animado: *"Los elfos están entregando tu carta..."*.
- Al recibir respuesta de `POST /api/carta`, renderiza una **postal real** con:
  - Borde dentado tipo sello postal / estampilla navideña y acentos en rojo oscuro, verde pino y dorado.
  - Sello postal del Polo Norte y destinatario (`nombre` y `ciudad`).
  - Mensaje de Santa en **tipografía manuscrita** legible de alto contraste (`#241710` sobre papel crema `#fdf8ec`).
  - Firma manuscrita explícita al pie: **"Santa Claus, Polo Norte"**.
  - Recuadro inferior con la carta original enviada.

### Estética, paleta de colores y animación ambiental
- **Paleta navideña clásica:** Rojo oscuro (`#7f1d1d` / `#6b1414`), verde pino (`#14452f` / `#0f3825`) y dorado (`#b4832c` / `#d4af37`), manteniendo contraste alto en textos, botones y pestañas.
- **Fondo de papel de carta antiguo:** Textura cálida tipo pergamino (`#f4ead5` / `#ead9b7`) construida con gradientes CSS puros sin recursos externos.
- **Nieve cayendo sutil:** Capa de fondo fija (`pointer-events: none`, `aria-hidden="true"`) animada exclusivamente con `transform: translate3d(...)` y `opacity` en CSS para no afectar el rendimiento en celular ni la legibilidad; reduce la cantidad de copos en pantallas pequeñas y respeta `prefers-reduced-motion: reduce`.

### Cartas recientes
- Ubicada en la segunda pestaña (**"Cartas recientes"**) del buzón, con contador de mensajes.
- Se carga al iniciar mediante `GET /api/carta` y se actualiza automáticamente al enviar una nueva carta.
- Muestra nombre, ciudad, fecha/hora formateada en español, extracto de la carta y un botón **"Ver postal de Santa →"** para abrir la respuesta correspondiente en la pestaña de la postal.

---

## 4. Estructura de archivos

```text
.
├── .dockerignore              # Exclusiones para la construcción de imagen Docker
├── .gcloudignore              # Exclusiones para despliegues con gcloud
├── .gitignore                 # Exclusiones estándar de Next.js y archivos .env*
├── Dockerfile                 # Build multi-etapa para producción (puerto 8080)
├── next.config.ts             # Configuración de Next.js con output: "standalone"
├── package.json               # Dependencias y scripts (dev, build, start, lint)
├── SPEC.md                    # Documentación de especificación del proyecto
└── src/
    ├── app/
    │   ├── api/
    │   │   └── carta/
    │   │       └── route.ts   # Endpoints GET y POST /api/carta
    │   ├── globals.css        # Estilos Tailwind CSS y patrón de borde postal
    │   ├── layout.tsx         # Layout raíz, metadatos y configuración lang="es"
    │   └── page.tsx           # Interfaz principal en dos paneles
    └── lib/
        └── santa.ts           # Tipos, plantillas en generarRespuesta y almacén en memoria
```

---

## 5. Cómo correr en local

1. **Instalar dependencias:**
   ```bash
   npm install
   ```
2. **Iniciar el servidor de desarrollo:**
   ```bash
   npm run dev
   ```
3. Abrir [http://localhost:3000](http://localhost:3000) en el navegador.

**Otros comandos útiles:**
- Verificar linting: `npm run lint`
- Verificar tipos: `npx tsc --noEmit`
- Compilar para producción: `npm run build`
- Ejecutar el servidor compilado en modo `standalone`:
  ```bash
  PORT=8080 HOSTNAME=0.0.0.0 node .next/standalone/server.js
  ```

---

## 6. Cómo desplegar en Cloud Run

El proyecto incluye `output: "standalone"` en `next.config.ts`, un `Dockerfile` multi-etapa escuchando en `0.0.0.0:8080`, y los archivos `.dockerignore` y `.gcloudignore` configurados.

1. **Autenticarse y seleccionar el proyecto de Google Cloud:**
   ```bash
   gcloud auth login
   gcloud config set project TU_PROJECT_ID
   ```
2. **Desplegar directamente desde el código fuente:**
   ```bash
   gcloud run deploy la-correspondencia-de-santa \
     --source . \
     --region us-central1 \
     --port 8080 \
     --allow-unauthenticated
   ```

*(Opcional)* Si prefieres construir la imagen manualmente con Docker:
```bash
docker build -t la-correspondencia-de-santa .
docker run -p 8080:8080 la-correspondencia-de-santa
```

---

## 7. Decisiones tomadas

- **Respuestas prediseñadas sin IA por ahora:** La función `generarRespuesta({ nombre, ciudad, carta })` en `src/lib/santa.ts` selecciona entre 5 plantillas festivas en español que personalizan el saludo con el nombre y la ciudad del remitente, agradecen la carta y mencionan a los elfos, a Rodolfo y al trineo. Se aisló en su propio módulo para facilitar su reemplazo futuro.
- **Almacenamiento en memoria del servidor:** Las cartas y sus respuestas se guardan en una lista en memoria (`globalThis.__santaCartasStore`) con un tope de `30` registros recientes (`MAX_CARTAS_MEMORIA`). Esto evita depender de una base de datos en esta primera etapa y conserva los datos entre recargas de módulos en desarrollo.
- **Validación estricta en API:** `POST /api/carta` valida tipos, recorta espacios (`.trim()`), rechaza campos vacíos y limita la carta a `500` caracteres (`MAX_CARTA_LENGTH`), devolviendo HTTP `400` ante entradas inválidas.
- **Rutas dinámicas compatibles con Next.js 16:** Se utiliza `await connection()` en `GET /api/carta` para garantizar que la lista de cartas recientes se evalúe en cada petición y no se prerenderice estáticamente con `cacheComponents: true`.
- **Tipografías del sistema y manuscrita local:** Se configuraron pilas tipográficas nativas (`ui-sans-serif`, `Georgia` y una pila manuscrita `--font-handwriting` con `"Segoe Script"`, `"Bradley Hand"`, `"Brush Script MT"`, `cursive`) en `src/app/globals.css` para asegurar compilaciones rápidas y reproducibles tanto en local como dentro de Docker sin depender de acceso externo a Google Fonts durante `next build`.
- **Nieve ligera en CSS puro:** Se implementó la animación de nieve mediante `@keyframes` con propiedades compuestas por GPU (`transform` y `opacity`) y menor densidad en móvil, evitando JavaScript en el bucle de animación para cuidar la batería y fluidez en celulares.

---

## 8. Pendientes

- **Conectar un modelo de IA para las respuestas de Santa:** Reemplazar la implementación basada en plantillas dentro de `generarRespuesta` en `src/lib/santa.ts` (convirtiéndola en `async`) por una llamada a un modelo generativo (por ejemplo, Gemini API) que responda de forma única al contenido específico de cada carta.
- **Persistencia permanente de cartas:** Sustituir el almacén en memoria en `src/lib/santa.ts` por una base de datos persistente (como Cloud Firestore, Cloud SQL o PostgreSQL) para que las cartas recientes no se pierdan al reiniciar o escalar instancias en Cloud Run.
- **Pruebas automatizadas:** Agregar pruebas unitarias para `generarRespuesta` y pruebas de integración para los endpoints de `/api/carta`.
