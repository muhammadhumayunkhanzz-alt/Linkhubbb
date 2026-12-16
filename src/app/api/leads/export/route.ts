import { NextResponse } from "next/server";
import { csvCell } from "@/lib/analytics";
import { getCurrentUser } from "@/lib/auth";
import { AppError } from "@/lib/errors";
import { jsonError } from "@/lib/http";
import { listLeads } from "@/lib/leads";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) throw new AppError(401, "Please sign in to continue.");
    if (user.plan !== "premium") {
      throw new AppError(402, "Email signup export is part of Premium. Upgrade to unlock it.");
    }

    const leads = await listLeads(user.id, 5000);
    const lines: string[] = [];
    lines.push(csvCell("Linkhub email signups"));
    lines.push([csvCell("Profile"), csvCell(user.username), csvCell("Total signups"), csvCell(String(leads.length))].join(","));
    lines.push([csvCell("Exported at"), csvCell(new Date().toISOString())].join(","));
    lines.push("");
    lines.push([csvCell("Email"), csvCell("Signed up (UTC)")].join(","));
    for (const lead of leads) {
      lines.push([csvCell(lead.email), csvCell(new Date(lead.createdAt).toISOString())].join(","));
    }

    // Prefix a UTF-8 BOM so spreadsheet apps read the file correctly.
    const csv = `\uFEFF${lines.join("\r\n")}\r\n`;
    return new NextResponse(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="linkhub-${user.username}-signups.csv"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    return jsonError(error);
  }
}
