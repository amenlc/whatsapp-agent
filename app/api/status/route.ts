import { NextResponse } from "next/server";
import fs from "fs";
import { QR_JSON_PATH, STATUS_JSON_PATH } from "@/lib/constants";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const status = fs.existsSync(STATUS_JSON_PATH)
      ? JSON.parse(fs.readFileSync(STATUS_JSON_PATH, "utf8"))
      : { connected: false, phone: null, qrAvailable: false };

    const qrData = fs.existsSync(QR_JSON_PATH)
      ? JSON.parse(fs.readFileSync(QR_JSON_PATH, "utf8"))
      : { qr: null };

    return NextResponse.json({
      connected: status.connected ?? false,
      phone: status.phone ?? null,
      qrAvailable: status.qrAvailable ?? false,
      qr: qrData.qr ?? null,
      error: status.error ?? null,
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to read status" },
      { status: 500 }
    );
  }
}
