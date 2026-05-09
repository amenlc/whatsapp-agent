import { NextRequest, NextResponse } from "next/server";
import { getMessages } from "@/db/queries/messages";

export const dynamic = "force-dynamic";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { searchParams } = new URL(req.url);
    const limit = Number(searchParams.get("limit") ?? 50);
    const offset = Number(searchParams.get("offset") ?? 0);
    const messages = getMessages(Number(id), limit, offset);
    return NextResponse.json(messages);
  } catch (err) {
    console.error("[api/conversations/[id]/messages]", err);
    return NextResponse.json({ error: "Failed to get messages" }, { status: 500 });
  }
}
