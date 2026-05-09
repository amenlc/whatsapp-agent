import { getDB } from "../db.js";
import type { Conversation, ConversationMode } from "../types.js";

export function listConversations(): Conversation[] {
  return getDB()
    .prepare("SELECT * FROM conversations ORDER BY updated_at DESC")
    .all() as Conversation[];
}

export function getConversation(id: number): Conversation | undefined {
  return getDB()
    .prepare("SELECT * FROM conversations WHERE id = ?")
    .get(id) as Conversation | undefined;
}

export function getConversationByJid(jid: string): Conversation | undefined {
  return getDB()
    .prepare("SELECT * FROM conversations WHERE jid = ?")
    .get(jid) as Conversation | undefined;
}

export function upsertConversation(jid: string, displayName?: string): Conversation {
  const db = getDB();
  db.prepare(
    `INSERT INTO conversations (jid, display_name)
     VALUES (?, ?)
     ON CONFLICT(jid) DO UPDATE SET
       display_name = COALESCE(excluded.display_name, display_name),
       updated_at   = datetime('now')`
  ).run(jid, displayName ?? null);

  return db.prepare("SELECT * FROM conversations WHERE jid = ?").get(jid) as Conversation;
}

export function setMode(id: number, mode: ConversationMode): void {
  getDB()
    .prepare("UPDATE conversations SET mode = ?, updated_at = datetime('now') WHERE id = ?")
    .run(mode, id);
}

export function deleteConversation(id: number): void {
  getDB().prepare("DELETE FROM conversations WHERE id = ?").run(id);
}
