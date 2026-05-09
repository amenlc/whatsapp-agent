import type { BaileysEventMap, WASocket } from "@whiskeysockets/baileys";
import fs from "fs";
import { upsertConversation } from "../../db/queries/conversations.js";
import { insertMessage, getRecentMessages } from "../../db/queries/messages.js";
import { generateReply } from "../gemini.js";
import { SYSTEM_PROMPT_PATH, BOT_CONTEXT_WINDOW } from "../../lib/constants.js";

type MessageUpsert = BaileysEventMap["messages.upsert"];

function getSystemPrompt(): string {
  try {
    return fs.readFileSync(SYSTEM_PROMPT_PATH, "utf8");
  } catch {
    return "You are a helpful customer service assistant.";
  }
}

function extractText(msg: MessageUpsert["messages"][number]): string | null {
  return (
    msg.message?.conversation ??
    msg.message?.extendedTextMessage?.text ??
    null
  );
}

export function makeMessageHandler(sock: WASocket) {
  return async function handleMessage(upsert: MessageUpsert) {
    if (upsert.type !== "notify") return;

    for (const msg of upsert.messages) {
      if (msg.key.fromMe) continue;
      const jid = msg.key.remoteJid ?? "";
      if (jid.endsWith("@g.us") || jid.endsWith("@broadcast")) continue;

      const text = extractText(msg);
      if (!text) continue;

      const displayName = msg.pushName ?? undefined;

      try {
        const conversation = upsertConversation(jid, displayName);
        insertMessage(conversation.id, "user", text);

        if (conversation.mode === "AI") {
          const history = getRecentMessages(conversation.id, BOT_CONTEXT_WINDOW);
          const systemPrompt = getSystemPrompt();

          await new Promise((r) => setTimeout(r, 1500));

          const reply = await generateReply(systemPrompt, history, text);
          if (reply) {
            insertMessage(conversation.id, "bot", reply);
            await sock.sendMessage(jid, { text: reply });
          }
        }
      } catch (err) {
        console.error("[bot] Error processing message:", err);
      }
    }
  };
}
