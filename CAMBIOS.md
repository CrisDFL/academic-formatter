# CAMBIOS — Historial del proyecto Academic Formatter AI

> Registro cronológico, módulo por módulo, de lo que se hizo, qué archivos se crearon o tocaron,
> qué decisiones se tomaron y qué errores sirvieron de aprendizaje.
> Última actualización: 2026-12-16
>
> **Cómo mantenerlo:** al cerrar cada módulo (o parte), agregar una sección al final con el mismo
> formato y actualizar la tabla de estado en `PROYECTO.md`.

---

## Antes del reinicio (descartado)

Se hizo un primer intento donde la IA generó el proyecto completo: un scaffold de Next.js con
Tailwind, componentes estilo shadcn, tema claro/oscuro, auth con Supabase y un esquema SQL con
varias tablas (profiles, documents, versions, exports, subscriptions, usage). Ese intento
funcionó (se desplegó en Vercel), pero el dueño decidió **empezar de cero** para aprender
escribiéndolo él mismo, con otro stack (NestJS en el backend, monolito modular). **Nada de ese
intento se reutiliza.** Lo único que se conserva como idea es el diseño general del esquema de
tablas, que se rediseñará con criterio más adelante.

---

## Módulo 0 — Instalación del entorno ✅
- Instalado en Windows: Node v24.14.0, npm 11.9.0, Git 2.45.1, Docker 29.3.1, VS Code, Postman y
  NestJS CLI 11.0.16 (`npm install -g @nestjs/cli`).
- Verificado con `node -v`, `npm -v`, `git --version`, `docker --version`, `nest --version`.

## Módulo 1 — Fundamentos de NestJS ✅
- Proyecto `api/` creado con `nest new api`.
- Módulo `health` (módulo + controlador + servicio): `GET /health` → `{ status: 'ok', timestamp }`.
- Aprendido: módulos, controladores, providers, inyección de dependencias.
- Error corregido: nombres copiados del ejemplo por defecto (`getHello`, `appService`).

## Módulo 2 — Conexión a Supabase desde NestJS ✅
- `ConfigModule.forRoot({ isGlobal: true })` en `app.module.ts`.
- Módulo `database`: `DatabaseService` crea el cliente de Supabase con `ConfigService`
  (`SUPABASE_URL`, `SUPABASE_ANON_KEY`) y lo expone con `getClient()`; `DatabaseModule` lo exporta.
- Endpoint de prueba `GET /database/ping` sobre la tabla `ping`.
- Aprendido: variables de entorno, `.from().select()`, patrón `{ data, error }`, diferencia entre
  `ConfigService` y `DatabaseService`.
- Errores: usar `.from('pong')` en vez del nombre real de la tabla; `SUPABASE_URL` con `/rest/v1/`
  al final (debe ser solo el dominio); no reiniciar el servidor tras cambiar el `.env`.

## Módulo 3 — Auth (backend) ✅
- `AuthModule` con `AuthGuard` (`CanActivate`): lee `Authorization: Bearer`, valida con
  `auth.getUser(token)`, guarda el usuario en `request.user`.
- Endpoint protegido `GET /auth/me`.
- Aprendido: JWT, guards, `imports` vs `providers` (error: `DatabaseModule` puesto en `providers`).
- Usuario de prueba creado en Supabase; token obtenido vía Postman.

## Módulo 4 — CRUD de `documents` ✅
- Tabla `documents` básica con RLS (`id`, `user_id`, `title`, `content_raw`, fechas).
- `nest generate resource documents`, DTOs con `class-validator`, `ValidationPipe` global en `main.ts`.
- 5 endpoints protegidos con `@UseGuards(AuthGuard)` a nivel de clase; filtran manualmente por
  `user_id` (el backend no propaga el JWT a Supabase, por eso RLS no se usa aún de verdad).
- Archivo `database.types.ts` creado (no conectado todavía).
- Errores: `+id` sobre un `uuid`; métodos del CLI sin proteger ni conectar a Supabase.
- Pendiente anotado: `.select().single()` en `update`, 404 cuando no afecta filas.

## Módulo 5 — Testing con Postman ✅
- Colección "Academic Formatter API" con environment (`baseUrl`, `token`), login con script que
  guarda el `access_token` y las requests de `documents` parametrizadas.

## Módulo 6 — Fundamentos de Next.js ✅
- Proyecto `web/` con `create-next-app` (TypeScript, ESLint, Tailwind, `src/`, App Router, sin
  React Compiler).
- Rutas por carpetas (`/about`), Server vs Client Components, home consumiendo `/health`.
- Backend movido al **puerto 3001** (el 3000 es del frontend). `NEXT_PUBLIC_API_URL` en `.env.local`.

## Módulo 7 — Diseño base ✅
- shadcn/ui (button, card, input, tabs, textarea según se fueron necesitando), `next-themes`
  (`ThemeProvider`, `ThemeToggle` con `resolvedTheme`), Framer Motion (`AnimatedCard` usando
  `children`).
- Errores de hidratación resueltos con el patrón `mounted`; algunos eran causados por extensiones
  de Opera GX (en Edge no aparecían).
- Aprendido: eventos en React, `children`, Server/Client Components, hydration.

## Módulo 8 — Auth (frontend) ✅
- Clientes de Supabase: `lib/supabase/client.ts` (navegador) y `server.ts` (servidor de Next).
- `/login` con correo/contraseña, **GitHub** y **Google** (OAuth), `auth/callback/route.ts` que
  intercambia el `code` por sesión, `proxy.ts` (renueva sesión y protege `/dashboard`),
  `/dashboard` con `LogoutButton` y llamada a `GET /auth/me` de NestJS con el JWT.
- Decisiones: quitar el `redirect` de `dashboard/page.tsx` confiando en el proxy (se recomendó
  mantener ambas capas); `useSearchParams` envuelto/ajustado para que `next build` pase.
- Aprendido: publishable key vs secret key (nunca la secreta en el front), dos servidores
  distintos (Next y NestJS), flujo OAuth, `Suspense`, estado de carga antes del `await`.
- Error: la clave secreta estuvo puesta en el front y rompió el login.

## Módulo 9 — Ingesta de contenido 🔄
**Parte 1–3 (backend)** — `ingestion` module:
- `POST /ingestion/upload` con `FileInterceptor('file')`, límite de 5 MB (`ParseFilePipe`),
  protegido con `AuthGuard`. `@types/multer` instalado.
- Servicio con un método por formato: `.txt` → `text`, `.md` → `markdown`, `.docx` → `html`
  (mammoth `convertToHtml`), `.pdf` → `text` (pdf-parse, `PDFParse` + `getText` + `destroy` en
  `finally`). Extensión no soportada → 400.
- Aprendido: `multipart/form-data`, interceptores vs guards vs pipes, buffers, `try/catch/finally`,
  contrato de salida honesto (`format` describe el contenido), tipo unión.

**Parte 4 (frontend)** — `dashboard/new/page.tsx` y `components/content-input.tsx`:
- Pestañas (texto pegado / archivo / idea), `FormData` hacia `/ingestion/upload`, CORS habilitado
  en `main.ts` para `http://localhost:3000`.
- Aprendido: CORS, `FormData`, estado derivado (contador de palabras), `res.ok` + `try/catch`
  (`fetch` solo lanza por errores de red).

**Parte 5 (en curso)** — guardar lo ingestado:
- Migración indicada: columna `content_format` en `documents` con `check`; `contentFormat` en el DTO
  con `@IsIn([...])`; mapeo a `content_format` en el servicio.
- `content-input.tsx` unificado: una función `handleProcess` según la pestaña activa que ingesta y
  llama a `POST /documents`.
- Decisión del dueño: **no** listar documentos en el dashboard por ahora (su diseño es distinto);
  el botón **Procesar** es el general y no cambia de lugar; el header `Authorization` repetido se
  generalizará después.
- Pendiente de cierre: ver "Pendientes" en `PROYECTO.md` (propagar errores de `saveDocumentToDB`,
  verificar migración/DTO/servicio, PDF escaneado, tipo `ExtractedContent`).

---

## Próximo

1. Cerrar el Módulo 9 (ajustes de la parte 5 y verificaciones).
2. **Módulo 10 — Motor de formatos académicos**, empezando por el lado de datos/backend:
   modelar las normas (APA, IEEE, ICONTEC, MLA, Chicago, Harvard) y sus campos como datos,
   exponerlas desde la API, y diseñar la tabla `documents` definitiva. La interfaz de formularios
   dinámicos se hará cuando exista el diseño en Figma.
