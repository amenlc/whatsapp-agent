import {
  makeWASocket,
  useMultiFileAuthState,
  fetchLatestBaileysVersion,
  type WASocket,
} from "@whiskeysockets/baileys";
import pino from "pino";
import { AUTH_PATH } from "../lib/constants";
import { makeConnectionHandler } from "./handlers/connection.handler";
import { makeMessageHandler } from "./handlers/message.handler";
import { updateSocket, setReconnectFn } from "./ipc-server";

async function createBaileysClient(): Promise<WASocket> {
  const { state, saveCreds } = await useMultiFileAuthState(AUTH_PATH);
  const { version } = await fetchLatestBaileysVersion();

  const sock = makeWASocket({
    version,
    auth: state,
    logger: pino({ level: "silent" }),
    printQRInTerminal: false,
    generateHighQualityLinkPreview: false,
    browser: ["WhatsApp Agent", "Chrome", "1.0.0"],
  });

  updateSocket(sock);

  const reconnect = () => createBaileysClient();
  const forceReconnect = () => {
    updateSocket(null);
    createBaileysClient().catch((err) =>
      console.error("[bot] Reconnect failed:", err)
    );
  };

  setReconnectFn(reconnect);

  sock.ev.on("creds.update", saveCreds);

  const handleConnection = makeConnectionHandler(reconnect, forceReconnect);
  sock.ev.on("connection.update", handleConnection);

  const handleMessage = makeMessageHandler(sock);
  sock.ev.on("messages.upsert", handleMessage);

  return sock;
}

export { createBaileysClient };
