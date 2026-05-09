import { getDB } from "../db.js";
import type { Message, MessageRole } from "../types.js";

export function insertMessage(
  conversationId: number,
  role: MessageRole,
  content: string
): Message {
  const db = getDB();
  const result = db
    .prepare(
      "INSERT INTO messages (conversation_id, role, content) VALUES (?, ?, ?)"
    )
    .run(conversationId, role, content);

  db.prepare(
    "UPDATE conversations SET updated_at = datetime('now') WHERE id = ?"
  ).run(conversationId);

  return db
    .prepare("SELECT * FROM messages WHERE id = ?")
    .get(result.lastInsertRowid) as Message;
}

export function getMessages(
  conversationId: number,
  limit = 50,
  offset = 0
): Message[] {
  return getDB()
    .prepare(
      "SELECT * FROM messages WHERE conversation_id = ? ORDER BY timestamp ASC LIMIT ? OFFSET ?"
    )
    .all(conversationId, limit, offset) as Message[];
}

export function getRecentMessages(conversationId: number, limit = 10): Message[] {
  const rows = getDB()
    .prepare(
      "SELECT * FROM messages WHERE conversation_id = ? ORDER BY timestamp DESC LIMIT ?"
    )
    .all(conversationId, limit) as Message[];
  return rows.reverse();
}

export function deleteMessagesByConversation(conversationId: number): void {
  getDB()
    .prepare("DELETE FROM messages WHERE conversation_id = ?")
    .run(conversationId);
}
