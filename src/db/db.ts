import Database from "better-sqlite3";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH = process.env.DB_PATH ?? path.join(__dirname, "../../data/whatsapp.db");

declare global {
  // eslint-disable-next-line no-var
  var __db: ReturnType<typeof Database> | undefined;
}

function createDB() {
  const dir = path.dirname(DB_PATH);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

  const db = new Database(DB_PATH);
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");
  return db;
}

export function getDB() {
  if (!globalThis.__db) {
    globalThis.__db = createDB();
  }
  return globalThis.__db;
}
