import { listVisibleLinks } from "@/lib/links";
import { renderProfileOgCard } from "@/lib/og";
import { getUserByUsername } from "@/lib/users";
import { usernameIssue } from "@/lib/validation";

type Context = { params: Promise<{ username: string }> };

export async function GET(_request: Request, context: Context) {
  const { username } = await context.params;
  const clean = username.toLowerCase();

  if (!usernameIssue(clean)) {
    try {
      const user = await getUserByUsername(clean);
      if (user && user.isPublished) {
        const links = await listVisibleLinks(user.id);
        return renderProfileOgCard({
          name: user.name,
          username: user.username,
          bio: user.bio,
          linkTitles: links.map((link) => link.title),
        });
      }
    } catch (error) {
      console.error("[linkhub:og]", error);
    }
  }

  return renderProfileOgCard({
    name: "Your name here",
    username: clean || "yourname",
    bio: "Claim your Linkhub page and bring every link together.",
    linkTitles: ["My latest work", "Shop", "Subscribe"],
  });
}
