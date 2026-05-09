import { NextResponse } from "next/server";
import fs from "fs";
import { BOT_IPC_URL, IPC_SECRET, AUTH_PATH, QR_JSON_PATH, STATUS_JSON_PATH } from "@/lib/constants";

export async function DELETE() {
  try {
    try {
      await fetch(`${BOT_IPC_URL}/disconnect`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Internal-Token": IPC_SECRET,
        },
        signal: AbortSignal.timeout(5_000),
      });
    } catch {
      // Bot may already be offline, continue cleanup
    }

    if (fs.existsSync(AUTH_PATH)) {
      fs.rmSync(AUTH_PATH, { recursive: true, force: true });
      fs.mkdirSync(AUTH_PATH, { recursive: true });
    }

    fs.writeFileSync(QR_JSON_PATH, JSON.stringify({ qr: null }));
    fs.writeFileSync(STATUS_JSON_PATH, JSON.stringify({ connected: false, phone: null, qrAvailable: false }));

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("[api/disconnect]", err);
    return NextResponse.json({ error: "Disconnect failed" }, { status: 500 });
  }
}
