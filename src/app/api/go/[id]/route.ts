import { cookies } from "next/headers";
import { recordEvent } from "@/lib/analytics";
import { getLinkById, isLinkLive } from "@/lib/links";
import { normalizeReferralSource } from "@/lib/url";
import { getUserById } from "@/lib/users";

type Context = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: Context) {
  const { id } = await context.params;
  const link = await getLinkById(id);
  if (!link || !/^[0-9a-f-]{36}$/i.test(link.id)) {
    return new Response("Link not found", { status: 404, headers: { "Cache-Control": "no-store" } });
  }

  const owner = await getUserById(link.userId);
  if (!owner || !owner.isPublished || !isLinkLive(link)) {
    return new Response("Link not found", { status: 404, headers: { "Cache-Control": "no-store" } });
  }

  const jar = await cookies();
  const source = normalizeReferralSource(jar.get("linkhub_ref")?.value);
  try {
    await recordEvent({ userId: owner.id, linkId: link.id, type: "click", referrerHost: source });
  } catch (error) {
    console.error("[linkhub:click]", error);
  }

  const destination = link.url;
  if (!/^(https?:\/\/|mailto:)/i.test(destination)) {
    return new Response("Link not found", { status: 404, headers: { "Cache-Control": "no-store" } });
  }

  return new Response(null, {
    status: 302,
    headers: {
      Location: destination,
      "Cache-Control": "no-store",
      "Referrer-Policy": "no-referrer",
    },
  });
}
