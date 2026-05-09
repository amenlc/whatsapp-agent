import type { BaileysEventMap } from "@whiskeysockets/baileys";
import { DisconnectReason } from "@whiskeysockets/baileys";
import type { Boom } from "@hapi/boom";
import fs from "fs";
import qrcode from "qrcode";
import qrcodeTerminal from "qrcode-terminal";
import { QR_JSON_PATH, STATUS_JSON_PATH } from "../../lib/constants.js";

type ConnectionUpdate = BaileysEventMap["connection.update"];

export function writeStatus(data: object) {
  fs.writeFileSync(STATUS_JSON_PATH, JSON.stringify(data, null, 2));
}

export function writeQR(qr: string | null) {
  fs.writeFileSync(QR_JSON_PATH, JSON.stringify({ qr }, null, 2));
}

export function makeConnectionHandler(
  reconnect: () => void,
  forceReconnect: () => void
) {
  const delays = [1000, 2000, 4000, 8000, 16000, 30000];
  let attempt = 0;

  return async function handleConnectionUpdate(update: ConnectionUpdate) {
    const { connection, lastDisconnect, qr } = update;

    if (qr) {
      try {
        const dataUrl = await qrcode.toDataURL(qr);
        writeQR(dataUrl);
        writeStatus({ connected: false, phone: null, qrAvailable: true });
        qrcodeTerminal.generate(qr, { small: true });
        console.log("[bot] QR code generated — scan from the dashboard");
      } catch (err) {
        console.error("[bot] Failed to generate QR:", err);
      }
    }

    if (connection === "open") {
      attempt = 0;
      writeQR(null);
      writeStatus({ connected: true, phone: null, qrAvailable: false });
      console.log("[bot] Connected to WhatsApp");
    }

    if (connection === "close") {
      const reason = (lastDisconnect?.error as Boom)?.output?.statusCode;
      const loggedOut =
        reason === DisconnectReason.loggedOut ||
        reason === DisconnectReason.forbidden;

      if (loggedOut) {
        writeQR(null);
        writeStatus({ connected: false, phone: null, qrAvailable: false, error: "Session expired — reconnecting" });
        console.log("[bot] Session expired, restarting client…");
        forceReconnect();
        return;
      }

      if (attempt < delays.length) {
        const delay = delays[attempt++];
        console.log(`[bot] Connection lost, retry in ${delay}ms (attempt ${attempt})`);
        writeStatus({ connected: false, phone: null, qrAvailable: false });
        setTimeout(reconnect, delay);
      } else {
        console.error("[bot] Max reconnect attempts reached");
        writeStatus({ connected: false, phone: null, qrAvailable: false, error: "Max reconnect attempts reached" });
      }
    }
  };
}
