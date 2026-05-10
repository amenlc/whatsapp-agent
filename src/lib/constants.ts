import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "../../");

export const BOT_IPC_PORT = Number(process.env.BOT_IPC_PORT ?? 3001);
export const BOT_IPC_URL = process.env.BOT_IPC_URL ?? "http://localhost:3001";
export const IPC_SECRET = process.env.IPC_SECRET ?? "";

export const DB_PATH = process.env.DB_PATH ?? path.join(ROOT, "data", "whatsapp.db");
export const AUTH_PATH = process.env.AUTH_PATH ?? path.join(ROOT, "auth");
export const TMP_PATH = process.env.TMP_PATH ?? path.join(ROOT, "tmp");
export const QR_JSON_PATH = path.join(TMP_PATH, "qr.json");
export const STATUS_JSON_PATH = path.join(TMP_PATH, "status.json");
export const SYSTEM_PROMPT_PATH = process.env.SYSTEM_PROMPT_PATH ?? path.join(ROOT, "prompts", "system.txt");

export const GEMINI_MODEL = process.env.GEMINI_MODEL ?? "gemini-2.0-flash";
export const BOT_CONTEXT_WINDOW = Number(process.env.BOT_CONTEXT_WINDOW ?? 10);
