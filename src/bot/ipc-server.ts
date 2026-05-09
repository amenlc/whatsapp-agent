import http from "http";
import type { WASocket } from "@whiskeysockets/baileys";
import { insertMessage } from "../db/queries/messages.js";
import { getConversationByJid } from "../db/queries/conversations.js";
import { BOT_IPC_PORT, IPC_SECRET } from "../lib/constants.js";

let currentSock: WASocket | null = null;

export function updateSocket(sock: WASocket | null) {
  currentSock = sock;
}

export function startIPCServer() {
  const server = http.createServer((req, res) => {
    const token = req.headers["x-internal-token"];
    if (IPC_SECRET && token !== IPC_SECRET) {
      res.writeHead(401, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ error: "Unauthorized" }));
      return;
    }

    if (req.method !== "POST") {
      res.writeHead(405);
      res.end();
      return;
    }

    let body = "";
    req.on("data", (chunk) => (body += chunk));
    req.on("end", async () => {
      try {
        const data = JSON.parse(body);

        if (req.url === "/send") {
          const { jid, text, conversationId } = data as {
            jid: string;
            text: string;
            conversationId: number;
          };

          if (!currentSock) {
            res.writeHead(503, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ error: "Bot not connected" }));
            return;
          }

          await currentSock.sendMessage(jid, { text });
          insertMessage(conversationId, "human", text);

          res.writeHead(200, { "Content-Type": "application/json" });
          res.end(JSON.stringify({ success: true }));
          return;
        }

        if (req.url === "/disconnect") {
          if (currentSock) {
            currentSock.end(undefined);
            currentSock = null;
          }
          res.writeHead(200, { "Content-Type": "application/json" });
          res.end(JSON.stringify({ ok: true }));
          return;
        }

        res.writeHead(404);
        res.end();
      } catch (err) {
        console.error("[ipc] Error:", err);
        res.writeHead(500, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ error: "Internal error" }));
      }
    });
  });

  server.listen(BOT_IPC_PORT, "127.0.0.1", () => {
    console.log(`[ipc] Server listening on 127.0.0.1:${BOT_IPC_PORT}`);
  });

  return server;
}
