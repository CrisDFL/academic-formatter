# Academic Formatter AI — Documento del proyecto

> Última actualización: 2026-12-16
> Este archivo es la fuente de verdad del estado del proyecto. Se actualiza al cerrar cada módulo
> (junto con `CAMBIOS.md`). Nunca incluir valores reales de claves en este archivo.

---

## 1. Qué es

**Academic Formatter AI** (nombre temporal) es una plataforma web que transforma contenido que el
estudiante ya tiene (o una idea) en un trabajo académico listo para entregar según normas
**APA 7, IEEE, ICONTEC, MLA, Chicago y Harvard**.

El problema que resuelve: los estudiantes ya tienen el contenido pero pierden mucho tiempo
acomodándolo a las normas. La IA no solo escribe: actúa como **editor académico**.

El objetivo final es un producto **real y comercial** (ingresos pasivos), pero el desarrollo se hace
en **modo aprendizaje**: el dueño del proyecto escribe el código él mismo, paso a paso, módulo por
módulo, con guía de una IA (ver `AGENT.md`).

### Funcionalidades previstas del producto

- Tres formas de entrada: **idea** (la IA genera el contenido), **texto pegado**, **archivo**
  (`.docx`, `.pdf`, `.md`, `.txt`).
- Elegir la norma; los **campos del formulario cambian dinámicamente** según la norma
  (APA: autor, universidad, profesor, curso, fecha; IEEE: autores, correo, abstract, keywords;
  ICONTEC: ciudad, programa, facultad, director, año; etc.).
- Acciones de edición con IA antes de generar: mejorar redacción, corregir ortografía, formalizar,
  reducir repeticiones, resumir, expandir, traducir a inglés académico, lenguaje técnico,
  detectar errores de formato, completar bibliografía, generar referencias, ajustar tono.
- **Vista previa en tiempo real** tipo Word y **panel lateral de revisión** automática
  (márgenes, fuente, interlineado, bibliografía, resumen, numeración, figuras, referencias).
- Exportación: PDF, Word, Markdown, LaTeX (futuro: Google Docs).
- Modelo **freemium**: gratis = solo PDF, marca de agua, 1 documento al día, sin IA avanzada;
  premium = sin marca de agua, todas las exportaciones, ilimitado, IA completa, plantillas
  premium, revisión inteligente, historial. También se quiere evaluar **pay-per-export**.
- Login con Google, GitHub y correo. Secciones simples: Historial, Documentos, Configuración, Plan.
- SEO completo, analítica (Google Analytics, PostHog, Microsoft Clarity) y plan de lanzamiento.

---

## 2. Estado actual (resumen rápido)

| Área | Estado |
|---|---|
| Entorno de desarrollo | Listo (Windows) |
| Backend NestJS (health, database, auth, documents, ingestion) | Funcionando |
| Auth completa (correo, GitHub, Google) con Supabase | Funcionando |
| Ingesta de archivos (txt, md, docx, pdf) | Funcionando |
| Frontend | **Muy básico, sin diseño definido** (ver sección 13) |
| Guardado de lo ingestado en `documents` | Implementado en el front; ver "Por verificar" (sección 12) |
| Motor de formatos académicos | Pendiente (Módulo 10) |
| IA (OpenAI) | Pendiente (Módulo 11) |
| Generación/exportación de documentos | Pendiente (Módulo 12) |
| Preview en tiempo real y panel de revisión | Pendiente (Módulo 13) |
| Planes y pagos | Pendiente (estructura en 14; pagos reales en 17) |
| Despliegue (Vercel + Railway + CI/CD) | Pendiente (Módulo 15) |

**Siguiente paso:** cerrar el Módulo 9 (ajuste de manejo de errores y verificación del guardado) y
empezar el **Módulo 10**, comenzando por el lado de datos/backend (modelar las normas como datos),
que no depende del diseño del frontend.

---

## 3. Stack y versiones

**Entorno del desarrollador:** Windows. Node v24.14.0, npm 11.9.0, Git 2.45.1, Docker 29.3.1,
NestJS CLI 11.0.16, Postman.

| Capa | Tecnología |
|---|---|
| Frontend | Next.js 16 (App Router, usa `proxy.ts`), React, TypeScript, TailwindCSS, shadcn/ui, next-themes, Framer Motion |
| Backend | NestJS 11 + TypeScript (**monolito modular**; migrar a microservicios después) |
| Base de datos / Auth / Storage | Supabase (Postgres + Auth + Storage), paquetes `@supabase/supabase-js` y `@supabase/ssr` |
| Librerías del backend | `@nestjs/config`, `class-validator`, `class-transformer`, `mammoth`, `pdf-parse` (API nueva: `PDFParse`), `@types/multer` |
| Testing de API | Postman (colección "Academic Formatter API" con environment) |
| Despliegue previsto | Vercel (frontend), Railway + Docker (backend), GitHub Actions (CI/CD) |
| IA prevista | OpenAI |
| Pagos previstos | Lemon Squeezy u otra alternativa (ver decisiones) |
| Estado previsto del editor | Zustand |
| Analítica prevista | PostHog + Google Analytics 4 (+ Microsoft Clarity) |

---

## 4. Arquitectura

```
┌────────────────────────────┐        ┌──────────────────────────────┐
│ web/  (Next.js, :3000)     │        │ api/  (NestJS, :3001)        │
│  - Server Components       │  HTTP  │  - HealthModule              │
│  - Client Components       │ ─────► │  - DatabaseModule            │
│  - proxy.ts (sesión/rutas) │  JWT   │  - AuthModule (AuthGuard)    │
└─────────────┬──────────────┘        │  - DocumentsModule (CRUD)    │
              │                       │  - IngestionModule (upload)  │
              │ login / sesión        └───────────────┬──────────────┘
              ▼                                       │ valida JWT / consultas
        ┌───────────────────────────────────────────────▼──────────┐
        │ Supabase: Auth + Postgres (RLS) + Storage                │
        └──────────────────────────────────────────────────────────┘
```

Flujo de autenticación:

1. El frontend inicia sesión **directo contra Supabase** (correo/contraseña, GitHub o Google).
2. Supabase devuelve una sesión con un JWT (`access_token`), que `@supabase/ssr` guarda en cookies.
3. El frontend manda ese JWT a NestJS en el header `Authorization: Bearer <token>`.
4. El `AuthGuard` de NestJS valida el token con `auth.getUser(token)` y deja el usuario en `request.user`.

NestJS **no** crea sesiones; solo verifica el token.

Flujo de ingesta (módulo actual):

1. Usuario elige una entrada en `ContentInput` (texto pegado o archivo) y pulsa **Procesar**.
2. Si es archivo: `POST /ingestion/upload` (multipart, campo `file`) → devuelve
   `{ filename, content, format }`.
3. El resultado (o el texto pegado) se guarda con `POST /documents`
   (`title`, `contentRaw`, `contentFormat`).
4. Todos los modos de entrada producen la misma forma de salida: `{ filename, content, format }`
   con `format` = `'text' | 'markdown' | 'html'`.

---

## 5. Estructura del repositorio

```
<raíz del proyecto>/
├── AGENT.md  CLAUDE.md  PROYECTO.md  CAMBIOS.md
├── postman/                      (colección exportada, si se guardó)
├── api/                          (NestJS)
│   ├── .env                      (SUPABASE_URL, SUPABASE_ANON_KEY — NO se sube a Git)
│   └── src/
│       ├── main.ts               (ValidationPipe global, CORS, puerto 3001)
│       ├── app.module.ts         (ConfigModule global + módulos)
│       ├── health/               (GET /health)
│       ├── database/             (DatabaseService con el cliente de Supabase; GET /database/ping)
│       ├── auth/                 (AuthGuard, GET /auth/me)
│       ├── documents/            (CRUD + dto/create-document.dto.ts, update-document.dto.ts)
│       └── ingestion/            (POST /ingestion/upload; un método por formato)
└── web/                          (Next.js)
    ├── .env.local                (NEXT_PUBLIC_*; NO se sube a Git)
    └── src/
        ├── proxy.ts              (refresca sesión y protege /dashboard)
        ├── app/
        │   ├── layout.tsx        (ThemeProvider)
        │   ├── page.tsx          (home: prueba de fetch a /health)
        │   ├── about/page.tsx
        │   ├── login/page.tsx    (correo + GitHub + Google)
        │   ├── auth/callback/route.ts   (intercambia el code OAuth por sesión)
        │   └── dashboard/
        │       ├── page.tsx      (muestra correo + id desde /auth/me + logout)
        │       └── new/page.tsx  (renderiza <ContentInput />)
        ├── components/
        │   ├── content-input.tsx (pestañas texto/archivo/idea + botón Procesar)
        │   ├── animated-card.tsx, theme-provider.tsx, theme-toggle.tsx, logout-button.tsx
        │   └── ui/               (shadcn: button, input, tabs, textarea, ...)
        └── lib/supabase/
            ├── client.ts         (createSupabaseClient — navegador)
            └── server.ts         (createSupabaseServerClient — servidor de Next)
```

También existe `database.types.ts` (tipos de la tabla `documents`), todavía **no conectado** a
`createClient<Database>()`.

---

## 6. Endpoints del backend (NestJS, puerto 3001)

| Método y ruta | Acceso | Descripción |
|---|---|---|
| `GET /health` | Público | Devuelve `{ status, timestamp }` |
| `GET /database/ping` | Público | Lee la tabla de prueba `ping` |
| `GET /auth/me` | JWT | Devuelve el usuario autenticado |
| `POST /documents` | JWT | Crea documento (`title`, `contentRaw`, `contentFormat`) |
| `GET /documents` | JWT | Lista los documentos del usuario |
| `GET /documents/:id` | JWT | Un documento del usuario |
| `PATCH /documents/:id` | JWT | Actualiza campos enviados |
| `DELETE /documents/:id` | JWT | Borra un documento del usuario |
| `POST /ingestion/upload` | JWT | Recibe archivo (campo `file`, máx. 5 MB; `.txt .md .docx .pdf`) y devuelve `{ filename, content, format }` |

Formato devuelto por la ingesta: `.txt` y `.pdf` → `text`; `.md` → `markdown`;
`.docx` → `html` (mammoth `convertToHtml`).

---

## 7. Base de datos (Supabase / Postgres)

- `ping` — tabla de prueba (`id`, `message`).
- `documents` — `id uuid`, `user_id uuid` (FK a `auth.users`), `title`, `content_raw`,
  `created_at`, `updated_at`, y **`content_format`** (`'text' | 'markdown' | 'html'`,
  default `'text'`, con `check`; migración indicada en Módulo 9 parte 5).
  RLS activado con política "el usuario gestiona sus propios documentos".
- **Nota:** el backend usa la clave pública sin propagar el JWT del usuario, por lo que hoy filtra
  **manualmente** con `.eq('user_id', userId)` en cada consulta. Propagar el JWT para que RLS
  funcione de verdad está pendiente.
- La tabla `documents` está **intencionalmente básica**. El diseño definitivo (campos como
  `format_type`, `format_fields` jsonb, `status`, versiones, exportaciones, suscripciones,
  uso diario) se hace con criterio en el Módulo 10 en adelante.

---

## 8. Variables de entorno (solo nombres)

`api/.env`: `SUPABASE_URL` (solo el dominio base, sin `/rest/v1/`), `SUPABASE_ANON_KEY`.

`web/.env.local`: `NEXT_PUBLIC_API_URL` (http://localhost:3001),
`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.

Reglas: la **secret key / service_role** de Supabase nunca va en el frontend ni con prefijo
`NEXT_PUBLIC_`. Los Client Secret de OAuth (GitHub/Google) viven solo en el panel de Supabase.
Los cambios en `.env` requieren reiniciar el servidor.

---

## 9. Roadmap v3 y estado

| # | Módulo | Estado |
|---|---|---|
| 0 | Instalación del entorno | ✅ |
| 1 | Fundamentos de NestJS (`/health`) | ✅ |
| 2 | Conexión a Supabase desde NestJS | ✅ |
| 3 | Auth backend (JWT, guard) | ✅ |
| 4 | CRUD de `documents` | ✅ |
| 5 | Testing con Postman | ✅ |
| 6 | Fundamentos de Next.js | ✅ |
| 7 | Diseño base (shadcn, tema, Framer Motion) | ✅ |
| 8 | Auth frontend (correo, GitHub, Google, proxy) | ✅ |
| 9 | Ingesta de contenido | 🔄 backend ✅, frontend ✅, en cierre (ver sección 12) |
| 10 | Motor de formatos académicos (diseño real de datos, formularios dinámicos, Zustand) | ⏳ |
| 11 | Integración con IA (OpenAI, prompts, streaming; modo "idea") | ⏳ |
| 12 | Generación de documentos (docx / PDF / LaTeX / Markdown) | ⏳ |
| 13 | Vista previa en tiempo real + panel de revisión (sanitizar HTML aquí) | ⏳ |
| 14 | Estructura de planes y pagos (sin activar) | ⏳ |
| 15 | CI/CD y despliegue (GitHub Actions, Docker, Railway, Vercel) | ⏳ |
| 16 | SEO + analítica | ⏳ |
| 17 | Pagos reales + lanzamiento | ⏳ |

---

## 10. Decisiones tomadas (y por qué)

- **Reinicio total** del proyecto para aprender escribiéndolo uno mismo. El intento anterior
  (scaffold completo generado por IA, módulos 0 y 1 de un roadmap anterior) fue **descartado**.
- **Backend primero, frontend después**: así el contrato de la API existe antes de las pantallas.
- **Monolito modular en NestJS**; microservicios más adelante, cuando haya más de un dominio que
  lo justifique.
- **Next.js sin React Compiler** por ahora (se añade cuando se domine lo básico).
- **Ingesta**: `.docx` se convierte a **HTML** (conserva títulos, listas, negritas) porque para
  formatear según normas se necesita la estructura. PDF solo da texto plano; PDF escaneado
  (sin texto) requiere OCR y queda **fuera del MVP**.
- **El campo `format` describe el contenido, no el archivo** (`text`, `markdown`, `html`).
- **Seguridad en capas**: proxy (filtro rápido) + verificación en página/API + `AuthGuard` +
  RLS. HTML de usuarios no se renderiza sin sanitizar.
- **Pagos**: se construirá la **estructura** (planes, límites, flags) pero sin activar cobros.
  Stripe no está disponible en Colombia; Lemon Squeezy exige un proyecto avanzado para aprobar la
  cuenta. Se retomará (Lemon Squeezy u otra alternativa) con el proyecto avanzado.
- **Supabase Storage** (guardar el archivo original subido): no decidido; hoy solo se guarda el
  contenido extraído.

---

## 11. Convenciones de trabajo del código

- NestJS: un módulo por dominio, controlador delgado, lógica en el servicio, DTOs con
  `class-validator`, `ValidationPipe` global, `imports` para conectar módulos y `providers` para
  clases inyectables, imports con alias `src/...`.
- Next.js: Server Components por defecto; `"use client"` solo para interactividad; dos clientes de
  Supabase (navegador y servidor); variables del navegador con prefijo `NEXT_PUBLIC_`.
- Subidas con `FormData` (sin `Content-Type` manual); peticiones JSON con
  `Content-Type: application/json`.
- Manejo de errores en el frontend: `try / catch / finally`, `res.ok`, mostrar `message` del
  servidor, un solo lugar para mostrar resultado y error.
- Comentarios del código en español. Los mensajes de excepción del backend están hoy mezclados
  (inglés); unificar idioma está pendiente.

---

## 12. Pendientes y deuda técnica

**Cierre del Módulo 9**
- En `content-input.tsx`, `saveDocumentToDB` atrapa su propio error y no lo relanza: si el guardado
  falla, `handleProcess` igual muestra la vista previa como si hubiera salido bien. Dejar que el
  error se propague hasta el `catch` de `handleProcess`.
- Pulsar "Procesar" varias veces crea documentos duplicados.
- Pestaña "Escribir idea": sin contenido; no da aviso.
- **Por verificar:** que la columna `content_format` exista en Supabase y que `GET /documents`
  devuelva `content_format` correcto para texto, markdown y html; que el DTO rechace con 400 un
  `contentFormat` inválido; que la detección de **PDF escaneado** (texto vacío → 400) esté
  implementada; que el tipo `ExtractedContent` esté aplicado en el servicio de ingesta.

**Mejoras generales**
- Extraer el header `Authorization` repetido a una función (`src/lib/api.ts`).
- `update` y `remove` no devuelven el documento afectado ni responden 404 si no existe.
- Propagar el JWT del usuario a Supabase para que RLS aplique de verdad.
- Conectar `database.types.ts` con `createClient<Database>()`.
- `layout.tsx`: verificar `lang="es"` y metadata reales (SEO).
- CORS: el origen está escrito a mano; pasarlo a variable de entorno al desplegar.
- Tipos duplicados entre `api` y `web` (`ExtractedContent`): unificar en el futuro.
- Sanitizar el HTML antes de renderizarlo (Módulo 13).
- Colección de Postman: añadir la request de `/ingestion/upload` y exportarla.

---

## 13. Estado del frontend y del diseño

- El frontend es **muy básico**: las pantallas existen para probar el flujo, **no hay diseño
  definido**. No inventar ni imponer un diseño.
- El dueño planea diseñarlo en **Figma**; avisará cuando quiera algo concreto o si quiere que la
  IA proponga uno.
- Decisiones de interfaz ya tomadas: el botón **Procesar** es el general de la pantalla de
  ingesta y no cambiará de ubicación. **No** se listarán documentos en el dashboard por ahora
  (su diseño es distinto al que se planteó).
- Aspiración visual (del brief original): moderno, premium, mucho espacio en blanco, modo
  claro/oscuro, glassmorphism muy sutil, inspirado en Linear, Stripe, Vercel, Notion, Apple y
  Raycast. Aún es una intención, no un diseño.
