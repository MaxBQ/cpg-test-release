import { cpgService } from "@/lib/services/cpgService";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const id = req.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "No ID" }, { status: 400 });
  const data = cpgService.getSourceCode(id);
  return NextResponse.json(data || { content: "// Code not found" });
}
