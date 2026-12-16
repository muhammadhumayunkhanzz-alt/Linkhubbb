/**
 * Local demo data for Linkhub. Safe to run more than once: existing demo
 * accounts are left untouched. Run with `npm run seed`.
 *
 * Demo password for every account: LinkhubDemo1
 */
import { randomBytes, scryptSync, randomUUID } from "node:crypto";
import { dbOne, dbRun, getDb } from "../src/lib/db";
import { createLink } from "../src/lib/links";
import { createUser, updatePageSettings, updateProfile } from "../src/lib/users";
import type { ButtonStyle, LinkKind, PageLayout, ThemeName } from "../src/lib/types";

const DEMO_PASSWORD = "LinkhubDemo1";
const DAY = 24 * 60 * 60 * 1000;

function hashPassword(password: string): string {
  const salt = randomBytes(16);
  const derived = scryptSync(password.normalize("NFKC"), salt, 64, { N: 16384, r: 8, p: 1, maxmem: 64 * 1024 * 1024 });
  return `scrypt$16384$8$1$${salt.toString("hex")}$${derived.toString("hex")}`;
}

interface DemoLink {
  kind: LinkKind;
  title: string;
  url: string;
  description?: string;
  isActive?: boolean;
  weight: number;
}

interface DemoProfile {
  email: string;
  name: string;
  username: string;
  bio: string;
  premium: boolean;
  theme: ThemeName;
  buttonStyle: ButtonStyle;
  pageLayout: PageLayout;
  hideBranding: boolean;
  seoTitle: string;
  seoDescription: string;
  collectEmails?: boolean;
  emailHeadline?: string;
  sampleLeads?: { email: string; daysAgo: number }[];
  links: DemoLink[];
}

const PROFILES: DemoProfile[] = [
  {
    email: "maya@example.com",
    name: "Maya Naidoo",
    username: "maya",
    bio: "Ceramic artist in Cape Town. Studio drops, markets and commissions.",
    premium: false,
    theme: "cobalt",
    buttonStyle: "rounded",
    pageLayout: "classic",
    hideBranding: false,
    seoTitle: "Maya Naidoo — ceramic artist",
    seoDescription: "Studio drops, markets and commissions from ceramic artist Maya Naidoo in Cape Town.",
    links: [
      { kind: "store", title: "Shop the latest drop", url: "https://example.com/maya/shop", description: "Small-batch stoneware, new every month", weight: 9 },
      { kind: "instagram", title: "Instagram", url: "https://instagram.com/maya.makes", weight: 7 },
      { kind: "booking", title: "Book a studio visit", url: "https://example.com/maya/visit", description: "Fridays and Saturdays in Observatory", weight: 4 },
      { kind: "mail", title: "Commissions & wholesale", url: "mailto:hello@example.com", weight: 2 },
    ],
  },
  {
    email: "lebo@example.com",
    name: "Lebo Mokoena",
    username: "lebo",
    bio: "DJ, radio host and playlist curator. New mixes every Friday.",
    premium: true,
    theme: "midnight",
    buttonStyle: "pill",
    pageLayout: "grid",
    hideBranding: true,
    seoTitle: "Lebo Mokoena — mixes, shows and bookings",
    seoDescription: "Fresh Friday mixes, radio show links, playlists and booking details for Lebo Mokoena.",
    collectEmails: true,
    emailHeadline: "Get new mixes and gig dates by email",
    sampleLeads: [
      { email: "thandi.dlamini@example.com", daysAgo: 0.02 },
      { email: "sipho.k@example.com", daysAgo: 1 },
      { email: "emma.watson@example.com", daysAgo: 3 },
      { email: "kagiso.m@example.com", daysAgo: 6 },
      { email: "liam.vanwyk@example.com", daysAgo: 12 },
    ],
    links: [
      { kind: "music", title: "Friday mix", url: "https://example.com/lebo/friday-mix", description: "This week's 60-minute set", weight: 12 },
      { kind: "podcast", title: "The Late Shift podcast", url: "https://example.com/lebo/podcast", weight: 6 },
      { kind: "youtube", title: "Live sets on YouTube", url: "https://youtube.com/@lebomokoena", weight: 5 },
      { kind: "booking", title: "Book me for an event", url: "https://example.com/lebo/bookings", weight: 3 },
      { kind: "x", title: "X / Twitter", url: "https://x.com/lebomokoena", weight: 2 },
      { kind: "whatsapp", title: "WhatsApp for gigs", url: "https://wa.me/27820000000", weight: 1 },
    ],
  },
  {
    email: "arjun@example.com",
    name: "Arjun Patel",
    username: "arjun",
    bio: "Product designer and weekend photographer. Portfolio, writing and prints.",
    premium: true,
    theme: "frost",
    buttonStyle: "outline",
    pageLayout: "spotlight",
    hideBranding: false,
    seoTitle: "Arjun Patel — product designer & photographer",
    seoDescription: "Selected product design work, writing and photography prints by Arjun Patel.",
    collectEmails: true,
    emailHeadline: "Occasional notes on new work and prints",
    sampleLeads: [
      { email: "nina.coetzee@example.com", daysAgo: 0.2 },
      { email: "tom.baker@example.com", daysAgo: 4 },
      { email: "zanele.n@example.com", daysAgo: 9 },
    ],
    links: [
      { kind: "portfolio", title: "Design portfolio", url: "https://example.com/arjun/work", description: "Case studies from the last three years", weight: 8 },
      { kind: "store", title: "Photography prints", url: "https://example.com/arjun/prints", weight: 5 },
      { kind: "linkedin", title: "LinkedIn", url: "https://linkedin.com/in/arjunpatel", weight: 3 },
      { kind: "document", title: "Download my CV", url: "https://example.com/arjun/cv.pdf", weight: 2 },
    ],
  },
  {
    email: "naledi@example.com",
    name: "Naledi's Bakery",
    username: "naledis-bakery",
    bio: "Weekend sourdough and koeksisters from a tiny kitchen in Soweto.",
    premium: false,
    theme: "cobalt",
    buttonStyle: "rounded",
    pageLayout: "classic",
    hideBranding: false,
    seoTitle: "Naledi's Bakery — weekend sourdough",
    seoDescription: "Order weekend sourdough, koeksisters and custom cakes from Naledi's Bakery in Soweto.",
    links: [
      { kind: "whatsapp", title: "Order on WhatsApp", url: "https://wa.me/27820000001", description: "Reply before Thursday for weekend pickup", weight: 10 },
      { kind: "store", title: "Weekly menu", url: "https://example.com/naledi/menu", weight: 6 },
      { kind: "instagram", title: "Instagram", url: "https://instagram.com/naledis.bakery", weight: 4 },
    ],
  },
];

const SOURCES = ["instagram.com", "l.instagram.com", "t.co", "google.com", "youtube.com", "facebook.com", null];
const SOURCE_WEIGHTS = [34, 18, 14, 12, 10, 6, 6];

function pickSource(index: number): string | null {
  // Deterministic weighting so seeded data is stable between runs.
  const total = SOURCE_WEIGHTS.reduce((sum, value) => sum + value, 0);
  let cursor = (index * 37) % total;
  for (let i = 0; i < SOURCES.length; i += 1) {
    cursor -= SOURCE_WEIGHTS[i];
    if (cursor < 0) return SOURCES[i];
  }
  return null;
}

async function seedLeads(userId: string, profile: DemoProfile): Promise<number> {
  if (!profile.collectEmails) return 0;
  const count = await dbOne<{ n: number }>("SELECT COUNT(*) AS n FROM leads WHERE user_id = ?", [userId]);
  if (Number(count?.n ?? 0) > 0) return 0;
  const now = Date.now();
  let added = 0;
  for (const lead of profile.sampleLeads ?? []) {
    await dbRun(
      "INSERT INTO leads (id, user_id, email, created_at) VALUES (?, ?, ?, ?) ON CONFLICT(user_id, email) DO NOTHING",
      [randomUUID(), userId, lead.email, Math.round(now - lead.daysAgo * DAY)],
    );
    added += 1;
  }
  return added;
}

async function seed() {
  // Make sure the schema exists.
  await getDb();
  let created = 0;

  for (const profile of PROFILES) {
    const existing = await dbOne<{ id: string; plan: string }>("SELECT id, plan FROM users WHERE email = ? LIMIT 1", [profile.email]);
    if (existing) {
      if (profile.premium && profile.collectEmails) {
        // Top up demo accounts created before the email signup box existed.
        const row = await dbOne<{ collect_emails: number; email_headline: string }>(
          "SELECT collect_emails, email_headline FROM users WHERE id = ?",
          [existing.id],
        );
        if (row && (!row.collect_emails || !row.email_headline)) {
          await dbRun("UPDATE users SET collect_emails = 1, email_headline = ? WHERE id = ?", [
            profile.emailHeadline ?? "",
            existing.id,
          ]);
        }
        const added = await seedLeads(existing.id, profile);
        if (added) console.log(`• ${profile.username} already exists — enabled demo email signups (${added} leads)`);
        else console.log(`• ${profile.username} already exists — skipped`);
      } else {
        console.log(`• ${profile.username} already exists — skipped`);
      }
      continue;
    }

    const user = await createUser({
      name: profile.name,
      username: profile.username,
      email: profile.email,
      passwordHash: hashPassword(DEMO_PASSWORD),
    });
    created += 1;

    await updateProfile(user.id, { name: profile.name, username: profile.username, bio: profile.bio, avatarUrl: "" });
    await updatePageSettings(user.id, {
      theme: profile.theme,
      buttonStyle: profile.buttonStyle,
      pageLayout: profile.pageLayout,
      isPublished: true,
      isIndexable: true,
      seoTitle: profile.seoTitle,
      seoDescription: profile.seoDescription,
      hideBranding: profile.hideBranding,
    });

    if (profile.premium) {
      await dbRun("UPDATE users SET plan = 'premium', premium_until = NULL WHERE id = ?", [user.id]);
      if (profile.collectEmails) {
        await dbRun("UPDATE users SET collect_emails = 1, email_headline = ? WHERE id = ?", [
          profile.emailHeadline ?? "",
          user.id,
        ]);
        await seedLeads(user.id, profile);
      }
    }

    const links = [];
    for (const link of profile.links) {
      links.push(
        await createLink(user.id, profile.premium ? "premium" : "free", {
          kind: link.kind,
          title: link.title,
          url: link.url,
          description: link.description ?? "",
          isActive: link.isActive ?? true,
          startsAt: null,
          endsAt: null,
        }),
      );
    }

    // Seed 30 days of views and clicks so charts and top links have shape.
    const now = Date.now();
    const events: { sql: string; args: (string | number | null)[] }[] = [];
    for (let day = 29; day >= 0; day -= 1) {
      const base = now - day * DAY;
      const views = 4 + ((day * 7 + profile.username.length) % 11) + (day < 7 ? 5 : 0);
      for (let v = 0; v < views; v += 1) {
        const at = base - ((v * 1337) % (12 * 60 * 60 * 1000));
        events.push({
          sql: "INSERT INTO events (user_id, link_id, type, referrer_host, created_at) VALUES (?, ?, 'view', ?, ?)",
          args: [user.id, null, pickSource(v + day), at],
        });
      }
      const totalWeight = profile.links.reduce((sum, link) => sum + link.weight, 0);
      const clicks = Math.max(1, Math.round(views * 0.42));
      for (let c = 0; c < clicks; c += 1) {
        let cursor = ((c + 1) * 29 + day * 13 + profile.username.length) % totalWeight;
        let picked = links[0];
        for (let l = 0; l < links.length; l += 1) {
          cursor -= profile.links[l].weight;
          if (cursor < 0) {
            picked = links[l];
            break;
          }
        }
        const at = base - ((c * 977 + 501) % (12 * 60 * 60 * 1000));
        events.push({
          sql: "INSERT INTO events (user_id, link_id, type, referrer_host, created_at) VALUES (?, ?, 'click', ?, ?)",
          args: [user.id, picked.id, pickSource(c + day), at],
        });
      }
    }
    const db = await getDb();
    const tx = await db.transaction("write");
    for (const event of events) await tx.execute({ sql: event.sql, args: event.args });
    await tx.commit();

    // A completed payment record for the Premium demos.
    if (profile.premium) {
      const paidAt = now - 10 * DAY;
      await dbRun(
        `INSERT INTO payments (id, user_id, amount_cents, currency, status, pf_payment_id, pf_token, period_start, period_end, created_at, updated_at)
         VALUES (?, ?, 499, 'ZAR', 'complete', ?, NULL, ?, ?, ?, ?)`,
        [randomUUID(), user.id, `demo_${paidAt}`, paidAt, paidAt + 30 * DAY, paidAt, paidAt],
      );
    }

    console.log(`✓ ${profile.username} (${profile.premium ? "Premium" : "Free"}) with ${links.length} links and ${events.length} events`);
  }

  console.log(created ? `\nSeeded ${created} demo accounts. Sign in with any demo email and password: ${DEMO_PASSWORD}` : "\nDemo data already present.");
}

seed().catch((error) => {
  console.error("Seed failed:", error);
  process.exit(1);
});
