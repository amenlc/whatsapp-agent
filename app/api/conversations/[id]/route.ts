import { NextRequest, NextResponse } from "next/server";
import { deleteConversation, getConversation } from "@/db/queries/conversations";

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const conv = getConversation(Number(id));
    if (!conv) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    deleteConversation(Number(id));
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("[api/conversations/[id]]", err);
    return NextResponse.json({ error: "Failed to delete" }, { status: 500 });
  }
}
