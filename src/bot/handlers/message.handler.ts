import type { BaileysEventMap, WASocket } from "@whiskeysockets/baileys";
import fs from "fs";
import { upsertConversation } from "../../db/queries/conversations";
import { insertMessage, getRecentMessages } from "../../db/queries/messages";
import { generateReply } from "../gemini";
import { SYSTEM_PROMPT_PATH, BOT_CONTEXT_WINDOW } from "../../lib/constants";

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
    console.log("[bot] messages.upsert type:", upsert.type);
    if (upsert.type !== "notify") return;

    for (const msg of upsert.messages) {
      const jid = msg.key.remoteJid ?? "";
      console.log("[bot] message from:", jid, "fromMe:", msg.key.fromMe);
      if (msg.key.fromMe) continue;
      if (jid.endsWith("@g.us") || jid.endsWith("@broadcast")) continue;

      const text = extractText(msg);
      console.log("[bot] extracted text:", text);
      if (!text) continue;

      const displayName = msg.pushName ?? undefined;

      try {
        const conversation = upsertConversation(jid, displayName);
        insertMessage(conversation.id, "user", text);
        console.log("[bot] conversation mode:", conversation.mode);

        if (conversation.mode === "AI") {
          const history = getRecentMessages(conversation.id, BOT_CONTEXT_WINDOW);
          const systemPrompt = getSystemPrompt();

          await new Promise((r) => setTimeout(r, 1500));

          const reply = await generateReply(systemPrompt, history, text);
          if (reply) {
            insertMessage(conversation.id, "bot", reply);
            await sock.sendMessage(jid, { text: reply });
          } else {
            console.error("[bot] generateReply returned null — no response sent to", jid);
          }
        }
      } catch (err) {
        console.error("[bot] Error processing message:", err);
      }
    }
  };
}
