import { cpgService } from "@/lib/services/cpgService";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const term = req.nextUrl.searchParams.get("term") || "";
  const results = cpgService.searchFunctions(term);
  return NextResponse.json(results);
}
