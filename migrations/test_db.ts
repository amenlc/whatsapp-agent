import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const db = new Database(path.join(__dirname, "../data/whatsapp.db"));

const tables = db.prepare("SELECT name FROM sqlite_master WHERE type='table'").all() as {name: string}[];
console.log("Tables:", tables.map(t => t.name).join(", "));

db.prepare("INSERT OR IGNORE INTO conversations (jid, display_name) VALUES (?, ?)").run("test@s.whatsapp.net", "Test User");
const conv = db.prepare("SELECT * FROM conversations WHERE jid = ?").get("test@s.whatsapp.net") as {id: number, jid: string};
console.log("Conversation:", conv);

db.prepare("INSERT INTO messages (conversation_id, role, content) VALUES (?, ?, ?)").run(conv.id, "user", "Hola!");
const msgs = db.prepare("SELECT * FROM messages WHERE conversation_id = ?").all(conv.id);
console.log("Messages:", msgs);

db.prepare("DELETE FROM conversations WHERE jid = ?").run("test@s.whatsapp.net");
console.log("DB test passed.");
db.close();
