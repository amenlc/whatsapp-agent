# WhatsApp Agent

Sistema local de atención al cliente vía WhatsApp. Conecta un número de WhatsApp mediante código QR, responde automáticamente con IA (Gemini 1.5 Flash) y ofrece un dashboard web para gestionar conversaciones en tiempo real.

---

## Características

- **Conexión QR**: escanea desde el dashboard, sin instalar nada en el teléfono
- **Respuesta automática con IA**: Gemini 1.5 Flash con contexto de conversación configurable
- **Modo HUMAN**: desactiva la IA por chat para que el operador responda manualmente
- **Dashboard en tiempo real**: polling automático cada 2 segundos, sin WebSockets
- **Persistencia SQLite**: mensajes y conversaciones sobreviven reinicios
- **Docker listo**: volúmenes persistentes para sesión, base de datos y prompts

---

## Requisitos

| Herramienta | Versión mínima | Notas |
|---|---|---|
| Node.js | v20 LTS o v22+ | v21 no tiene prebuilts para better-sqlite3 |
| npm | v10+ | incluido con Node.js |
| Cuenta Google AI Studio | — | para obtener `GEMINI_API_KEY` |
| Docker + Docker Compose | v24+ | solo para despliegue en contenedor |

---

## Instalación

```bash
# 1. Clonar o descomprimir el proyecto
cd whatsapp-agent

# 2. Instalar dependencias
npm install

# 3. Copiar el archivo de variables de entorno
cp .env.example .env
```

---

## Configuración

### Obtener API Key de Gemini

1. Ve a [Google AI Studio](https://aistudio.google.com/)
2. Inicia sesión con tu cuenta de Google
3. Haz clic en **"Create API key"** en el panel izquierdo
4. Selecciona **"Create API key in new project"** o un proyecto existente
5. Copia la API key que se genera
6. Pégala en tu archivo `.env` como `GEMINI_API_KEY=tu_api_key_aqui`

**Nota:** La API key de Google AI Studio tiene un límite de solicitudes gratuitas. Para producción considera usar la [API de Vertex AI](https://cloud.google.com/vertex-ai/docs/generative-ai/start/quickstarts/api-quickstart).

### Variables de entorno

Edita el archivo `.env` con tus valores reales:

```bash
# API Key de Google Gemini
# Obtener en: https://aistudio.google.com/
GEMINI_API_KEY=tu_api_key_aqui

# Token secreto para la comunicación interna entre Next.js y el bot
# Genera uno con: node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
IPC_SECRET=token_aleatorio_seguro

# Modelo de Gemini (puedes cambiarlo a gemini-1.5-pro, gemini-2.0-flash, etc.)
GEMINI_MODEL=gemini-2.5-flash-lite

# Número de mensajes del historial enviados a Gemini como contexto
BOT_CONTEXT_WINDOW=10
```

El resto de las variables (`DB_PATH`, `AUTH_PATH`, `TMP_PATH`, `PORT`, `BOT_IPC_URL`, `BOT_IPC_PORT`) tienen valores por defecto y no necesitan modificarse para uso local.

### System Prompt

El comportamiento de la IA se controla editando `prompts/system.txt`. El cambio se aplica en el próximo mensaje entrante sin necesidad de reiniciar.

---

## Iniciar el sistema

### Desarrollo (bot + dashboard en paralelo)

```bash
# Crea la base de datos con el schema inicial
npm run migrate

# Arranca el bot y el dashboard simultáneamente
npm run dev
```

Luego abre **http://localhost:3000** en el navegador.

### Producción (sin Docker)

```bash
npm run migrate
npm run build
npm run start
```

### Con Docker

```bash
# Construir la imagen y arrancar
docker compose up --build

# En reinicios posteriores (imagen ya construida)
docker compose up
```

El dashboard queda disponible en **http://localhost:3000**.  
Los datos persisten en `./auth/`, `./data/` y `./tmp/` del host.

---

## Flujo de uso

```
1. npm run dev  →  abre http://localhost:3000
2. Escanea el QR con WhatsApp (Ajustes → Dispositivos vinculados)
3. El dashboard transiciona automáticamente al panel principal
4. Los mensajes entrantes aparecen en tiempo real (modo AI por defecto)
5. Gemini responde automáticamente con el system prompt configurado
6. Para responder manualmente: cambia el toggle AI → HUMAN en la conversación
7. Escribe y envía desde el campo de texto inferior
```

---

## Estructura del proyecto

```
whatsapp-agent/
│
├── .env                          # Variables de entorno (NO commitear)
├── .env.example                  # Plantilla de variables de entorno
├── .gitignore
├── .gitattributes                # Normalización LF para todos los archivos de texto
├── .dockerignore
├── CHANGELOG.md
├── package.json
├── tsconfig.json                 # TypeScript para Next.js (moduleResolution: bundler)
├── tsconfig.bot.json             # TypeScript para el bot (moduleResolution: NodeNext)
├── next.config.ts                # better-sqlite3 marcado como serverExternalPackage
├── tailwind.config.ts
├── postcss.config.mjs
├── Dockerfile                    # Multi-stage: builder (Alpine + build tools) + runner
├── docker-compose.yml            # Volúmenes: auth/, data/, tmp/, prompts/
│
├── auth/                         # Sesión de Baileys (gitignored, volumen Docker)
├── data/                         # Base de datos SQLite (gitignored, volumen Docker)
│   └── whatsapp.db
├── tmp/                          # Estado del bot en tiempo real (gitignored)
│   ├── qr.json                   # { qr: "data:image/png;base64,..." | null }
│   └── status.json               # { connected: bool, phone: string|null, qrAvailable: bool }
│
├── prompts/
│   └── system.txt                # System prompt para Gemini (editable en caliente)
│
├── migrations/
│   ├── 001_initial_schema.sql    # DDL: tablas conversations, messages, _migrations
│   └── run_migrations.ts         # Aplica migraciones pendientes en orden
│
├── scripts/
│   └── verify.sh                 # Script de verificación del sistema
│
├── src/
│   ├── lib/
│   │   └── constants.ts          # Puertos, paths y constantes globales
│   │
│   ├── db/
│   │   ├── db.ts                 # Singleton de better-sqlite3 (WAL mode, FK activadas)
│   │   ├── types.ts              # Interfaces TypeScript: Conversation, Message, etc.
│   │   └── queries/
│   │       ├── conversations.ts  # listConversations, upsertConversation, setMode, deleteConversation
│   │       └── messages.ts       # insertMessage, getMessages, getRecentMessages
│   │
│   └── bot/
│       ├── index.ts              # Entry point: inicializa DB, IPC server y Baileys
│       ├── baileys.ts            # createBaileysClient(): configura socket y event listeners
│       ├── gemini.ts             # generateReply(): llama Gemini con historial de contexto
│       ├── ipc-server.ts         # HTTP server en 127.0.0.1:3001 — endpoints /send y /disconnect
│       └── handlers/
│           ├── connection.handler.ts  # Maneja QR, open, close con retry exponencial
│           └── message.handler.ts    # Procesa mensajes entrantes, decide AI/HUMAN, responde
│
└── app/                          # Next.js App Router
    ├── layout.tsx
    ├── page.tsx                  # Raíz: muestra QRScreen o Dashboard según estado
    ├── globals.css               # @import "tailwindcss"
    │
    ├── api/
    │   ├── status/route.ts           # GET  — lee tmp/status.json y tmp/qr.json
    │   ├── poll/route.ts             # GET  — estado + conversaciones + mensajes nuevos
    │   ├── disconnect/route.ts       # DELETE — desconecta bot y limpia sesión
    │   └── conversations/
    │       ├── route.ts             # GET  — lista todas las conversaciones
    │       └── [id]/
    │           ├── route.ts         # DELETE — elimina conversación y sus mensajes
    │           ├── messages/route.ts # GET  — historial de mensajes con paginación
    │           ├── send/route.ts    # POST — envía mensaje manual via IPC al bot
    │           └── mode/route.ts    # PATCH — cambia modo AI/HUMAN
    │
    └── components/
        ├── QRScreen.tsx          # Pantalla de escaneo con imagen QR y spinner de espera
        ├── Dashboard.tsx         # Layout principal: lista + panel de mensajes
        ├── ConversationList.tsx  # Panel izquierdo con lista de chats ordenada por actividad
        ├── ConversationItem.tsx  # Item de conversación con badge AI/HUMAN y timestamp
        ├── MessagePanel.tsx      # Panel derecho: historial + toggle + input manual
        ├── MessageBubble.tsx     # Burbuja de mensaje diferenciada por rol (user/bot/human)
        ├── ModeToggle.tsx        # Switch AI ↔ HUMAN con actualización optimista
        ├── ManualInput.tsx       # Textarea + botón enviar (deshabilitado en modo AI)
        └── Header.tsx            # Header con número conectado y botón desconectar
```

---

## API REST

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/api/status` | Estado de conexión del bot y QR actual |
| GET | `/api/poll` | Estado + conversaciones + mensajes nuevos (polling cada 2s) |
| GET | `/api/conversations` | Lista todas las conversaciones ordenadas por actividad |
| DELETE | `/api/conversations/:id` | Elimina conversación y todos sus mensajes |
| GET | `/api/conversations/:id/messages` | Historial de mensajes (`?limit=50&offset=0`) |
| POST | `/api/conversations/:id/send` | Envía mensaje manual `{ text: string }` |
| PATCH | `/api/conversations/:id/mode` | Cambia modo `{ mode: "AI" \| "HUMAN" }` |
| DELETE | `/api/disconnect` | Desconecta WhatsApp y borra la sesión |

---

## Arquitectura IPC

El bot y el dashboard se comunican sin WebSockets:

```
Frontend (Next.js)
  │
  ├── GET /api/poll  (cada 2s)  ──→  lee SQLite + tmp/status.json + tmp/qr.json
  │
  └── POST /api/conversations/:id/send
         │
         └──→  POST http://127.0.0.1:3001/send  (IPC interno)
                  │
                  └──→  sock.sendMessage()  +  insertMessage() en SQLite
```

El puerto 3001 **nunca se expone** fuera del contenedor ni de la máquina local. Las peticiones se autentican con el header `X-Internal-Token`.

---

## Variables de entorno — referencia completa

| Variable | Valor por defecto | Descripción |
|---|---|---|
| `GEMINI_API_KEY` | — | **Requerida.** API key de Google AI Studio |
| `IPC_SECRET` | — | **Requerida.** Token para autenticación interna |
| `GEMINI_MODEL` | `gemini-2.5-flash-lite` | Modelo de Gemini a usar |
| `BOT_CONTEXT_WINDOW` | `10` | Mensajes de historial enviados a Gemini |
| `SYSTEM_PROMPT_PATH` | `./prompts/system.txt` | Ruta al system prompt |
| `DB_PATH` | `./data/whatsapp.db` | Ruta a la base de datos SQLite |
| `AUTH_PATH` | `./auth` | Directorio de sesión de Baileys |
| `TMP_PATH` | `./tmp` | Directorio de archivos de estado |
| `BOT_IPC_PORT` | `3001` | Puerto del servidor IPC interno |
| `BOT_IPC_URL` | `http://localhost:3001` | URL interna para llamadas al bot |
| `PORT` | `3000` | Puerto del dashboard (Next.js) |
| `NODE_ENV` | `development` | Entorno de ejecución |

---

## Scripts npm

| Script | Comando | Descripción |
|---|---|---|
| `npm run migrate` | `tsx migrations/run_migrations.ts` | Aplica migraciones SQL pendientes |
| `npm run dev` | `concurrently bot + next dev` | Desarrollo con hot-reload |
| `npm run build` | `next build` | Compila el dashboard para producción |
| `npm run start` | `concurrently bot + next start` | Producción sin Docker |

---

## Datos y privacidad

Los siguientes directorios contienen datos sensibles y están en `.gitignore`:

- `auth/` — credenciales de sesión de WhatsApp (equivalente a estar logueado)
- `data/` — base de datos SQLite con todos los mensajes
- `tmp/` — estado de conexión y QR en tiempo real
- `.env` — API keys y secretos

**Nunca commitees estos directorios.** Si accidentalmente se añaden, usa `git rm --cached`.
