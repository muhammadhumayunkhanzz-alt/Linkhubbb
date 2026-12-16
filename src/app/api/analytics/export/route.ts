import { NextResponse } from "next/server";
import { csvCell, getAnalytics } from "@/lib/analytics";
import { getCurrentUser } from "@/lib/auth";
import { AppError } from "@/lib/errors";
import { jsonError } from "@/lib/http";

const RANGES = new Set([7, 30, 90]);

export async function GET(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) throw new AppError(401, "Please sign in to continue.");

    const requested = Number(new URL(request.url).searchParams.get("range") || 30);
    const days = RANGES.has(requested) ? requested : 30;
    const analytics = await getAnalytics(user.id, days);

    const lines: string[] = [];
    lines.push(csvCell("Linkhub analytics export"));
    lines.push([csvCell("Profile"), csvCell(user.username), csvCell("Range (days)"), csvCell(days)].join(","));
    lines.push([csvCell("Exported at"), csvCell(new Date().toISOString())].join(","));
    lines.push("");
    lines.push(csvCell("SUMMARY"));
    lines.push([csvCell("Metric"), csvCell("Value")].join(","));
    lines.push([csvCell("Views"), csvCell(analytics.views)].join(","));
    lines.push([csvCell("Clicks"), csvCell(analytics.clicks)].join(","));
    lines.push([csvCell("Click-through rate (%)"), csvCell(analytics.ctr)].join(","));
    lines.push("");
    lines.push(csvCell("DAILY"));
    lines.push([csvCell("Date (UTC)"), csvCell("Views"), csvCell("Clicks")].join(","));
    for (const point of analytics.daily) {
      lines.push([csvCell(point.date), csvCell(point.views), csvCell(point.clicks)].join(","));
    }
    lines.push("");
    lines.push(csvCell("LINKS"));
    lines.push([csvCell("Title"), csvCell("Clicks")].join(","));
    for (const link of analytics.topLinks) {
      lines.push([csvCell(link.title), csvCell(link.clicks)].join(","));
    }
    lines.push("");
    lines.push(csvCell("TRAFFIC SOURCES"));
    lines.push([csvCell("Source"), csvCell("Clicks")].join(","));
    for (const source of analytics.sources) {
      lines.push([csvCell(source.source), csvCell(source.clicks)].join(","));
    }

    // Prefix a UTF-8 BOM so spreadsheet apps read the file correctly.
    const csv = `\uFEFF${lines.join("\r\n")}\r\n`;
    return new NextResponse(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="linkhub-${user.username}-analytics-${days}d.csv"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    return jsonError(error);
  }
}
