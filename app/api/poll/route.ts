import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import { getDB } from "@/db/db";
import type { Conversation, Message } from "@/db/types";
import { QR_JSON_PATH, STATUS_JSON_PATH } from "@/lib/constants";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const conversationId = searchParams.get("conversationId");

    const status = fs.existsSync(STATUS_JSON_PATH)
      ? JSON.parse(fs.readFileSync(STATUS_JSON_PATH, "utf8"))
      : { connected: false, phone: null, qrAvailable: false };

    const qrData = fs.existsSync(QR_JSON_PATH)
      ? JSON.parse(fs.readFileSync(QR_JSON_PATH, "utf8"))
      : { qr: null };

    const db = getDB();
    const conversations = db
      .prepare("SELECT * FROM conversations ORDER BY updated_at DESC")
      .all() as Conversation[];

    let newMessages: Message[] = [];
    if (conversationId) {
      const since = searchParams.get("since");
      if (since) {
        newMessages = db
          .prepare(
            "SELECT * FROM messages WHERE conversation_id = ? AND timestamp > ? ORDER BY timestamp ASC"
          )
          .all(Number(conversationId), since) as Message[];
      } else {
        newMessages = db
          .prepare(
            "SELECT * FROM messages WHERE conversation_id = ? ORDER BY timestamp ASC LIMIT 50"
          )
          .all(Number(conversationId)) as Message[];
      }
    }

    return NextResponse.json({
      status: {
        connected: status.connected ?? false,
        phone: status.phone ?? null,
        qrAvailable: status.qrAvailable ?? false,
        qr: qrData.qr ?? null,
      },
      conversations,
      newMessages,
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    console.error("[api/poll]", err);
    return NextResponse.json({ error: "Poll failed" }, { status: 500 });
  }
}
