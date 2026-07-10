import { NextResponse } from "next/server";
import { scrapeData } from "@/lib/scraper";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const data = await scrapeData();
    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to scrape data" },
      { status: 500 }
    );
  }
}
