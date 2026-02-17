import { NextResponse } from "next/server";
import { cpgService } from "@/lib/services/cpgService";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing ID" }, { status: 400 });

  const data = cpgService.getFunctionNeighborhood(id);
  return NextResponse.json(data);
}
