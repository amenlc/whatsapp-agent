import "dotenv/config";
import fs from "fs";
import { TMP_PATH, QR_JSON_PATH, STATUS_JSON_PATH } from "../lib/constants.js";
import { getDB } from "../db/db.js";
import { startIPCServer } from "./ipc-server.js";
import { createBaileysClient } from "./baileys.js";

if (!fs.existsSync(TMP_PATH)) fs.mkdirSync(TMP_PATH, { recursive: true });

if (!fs.existsSync(QR_JSON_PATH)) {
  fs.writeFileSync(QR_JSON_PATH, JSON.stringify({ qr: null }));
}
if (!fs.existsSync(STATUS_JSON_PATH)) {
  fs.writeFileSync(STATUS_JSON_PATH, JSON.stringify({ connected: false, phone: null, qrAvailable: false }));
}

getDB();

startIPCServer();

createBaileysClient().catch((err) => {
  console.error("[bot] Fatal error:", err);
  process.exit(1);
});

process.on("SIGTERM", () => {
  console.log("[bot] SIGTERM received, shutting down");
  process.exit(0);
});

process.on("SIGINT", () => {
  console.log("[bot] SIGINT received, shutting down");
  process.exit(0);
});
