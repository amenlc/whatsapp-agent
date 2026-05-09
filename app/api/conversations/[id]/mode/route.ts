import { NextRequest, NextResponse } from "next/server";
import { setMode, getConversation } from "@/db/queries/conversations";
import type { ConversationMode } from "@/db/types";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json() as { mode: ConversationMode };

    if (!["AI", "HUMAN"].includes(body.mode)) {
      return NextResponse.json({ error: "Invalid mode" }, { status: 400 });
    }

    const conv = getConversation(Number(id));
    if (!conv) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    setMode(Number(id), body.mode);
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("[api/conversations/[id]/mode]", err);
    return NextResponse.json({ error: "Failed to set mode" }, { status: 500 });
  }
}
