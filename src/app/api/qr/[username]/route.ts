import QRCode from "qrcode";
import { getUserByUsername } from "@/lib/users";
import { profileUrl } from "@/lib/site";
import { usernameIssue } from "@/lib/validation";

type Context = { params: Promise<{ username: string }> };

export async function GET(_request: Request, context: Context) {
  const { username } = await context.params;
  const clean = username.toLowerCase();
  if (usernameIssue(clean)) return new Response("Not found", { status: 404 });

  const user = await getUserByUsername(clean);
  if (!user || !user.isPublished) return new Response("Not found", { status: 404 });

  try {
    const svg = await QRCode.toString(profileUrl(clean), {
      type: "svg",
      errorCorrectionLevel: "M",
      margin: 2,
      width: 512,
      color: { dark: "#6616dfff", light: "#fbf9feff" },
    });
    return new Response(svg, {
      status: 200,
      headers: {
        "Content-Type": "image/svg+xml; charset=utf-8",
        "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    console.error("[linkhub:qr]", error);
    return new Response("Could not create QR code", { status: 500 });
  }
}
