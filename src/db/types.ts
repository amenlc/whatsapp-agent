export type ConversationMode = "AI" | "HUMAN";
export type MessageRole = "user" | "bot" | "human";

export interface Conversation {
  id: number;
  jid: string;
  display_name: string | null;
  mode: ConversationMode;
  created_at: string;
  updated_at: string;
}

export interface Message {
  id: number;
  conversation_id: number;
  role: MessageRole;
  content: string;
  timestamp: string;
}
