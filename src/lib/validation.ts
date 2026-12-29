import { z } from "zod";
import { BUTTON_STYLE_IDS, LAYOUT_IDS, LINK_KIND_IDS, THEME_IDS } from "./options";

export const RESERVED_USERNAMES = new Set([
  "about",
  "account",
  "admin",
  "api",
  "apple-icon",
  "assets",
  "auth",
  "billing",
  "blog",
  "contact",
  "dashboard",
  "explore",
  "favicon.ico",
  "go",
  "help",
  "icon",
  "legal",
  "linkhub",
  "login",
  "manifest.webmanifest",
  "new",
  "payfast",
  "paystack",
  "pricing",
  "privacy",
  "refund-policy",
  "refunds",
  "robots.txt",
  "settings",
  "signup",
  "sitemap.xml",
  "static",
  "status",
  "support",
  "terms",
  "u",
  "www",
]);

export const USERNAME_PATTERN = /^[a-z0-9](?:[a-z0-9-]{1,28}[a-z0-9])$/;

export function cleanUsername(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9-]/g, "").replace(/^-+/, "").slice(0, 30);
}

export function usernameIssue(value: string): string | null {
  if (value.length < 3) return "Use at least 3 characters.";
  if (value.length > 30) return "Use 30 characters or fewer.";
  if (!USERNAME_PATTERN.test(value))
    return "Use lowercase letters, numbers and single hyphens; start and end with a letter or number.";
  if (value.includes("--")) return "Avoid repeating hyphens.";
  if (RESERVED_USERNAMES.has(value)) return "That username is reserved. Try another.";
  return null;
}

export const usernameSchema = z
  .string()
  .trim()
  .transform((value) => value.toLowerCase())
  .superRefine((value, ctx) => {
    const issue = usernameIssue(value);
    if (issue) ctx.addIssue({ code: "custom", message: issue });
  });

const emailSchema = z
  .string()
  .trim()
  .max(254, "Email address is too long.")
  .refine((value) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value), "Enter a valid email address.")
  .transform((value) => value.toLowerCase());

const passwordSchema = z
  .string()
  .min(10, "Use at least 10 characters.")
  .max(128, "Use 128 characters or fewer.")
  .refine((value) => /[A-Za-z]/.test(value) && /\d/.test(value), "Include at least one letter and one number.");

const optionalHttpUrl = z
  .string()
  .trim()
  .max(2048, "That URL is too long.")
  .refine((value) => value === "" || normalizeLinkUrlOk(value), "Enter a full http(s) URL, including the domain.");

function normalizeLinkUrlOk(value: string): boolean {
  if (!value) return false;
  if (/^mailto:/i.test(value)) return /^mailto:[^\s@]+@[^\s@]+\.[^\s@]+$/i.test(value);
  try {
    let candidate = value;
    if (candidate.startsWith("//")) candidate = `https:${candidate}`;
    if (!/^[a-z][a-z0-9+.-]*:/i.test(candidate)) candidate = `https://${candidate}`;
    const url = new URL(candidate);
    if (url.protocol !== "http:" && url.protocol !== "https:") return false;
    if (url.username || url.password) return false;
    return Boolean(url.hostname.includes(".") || url.hostname === "localhost");
  } catch {
    return false;
  }
}

export const linkUrlSchema = z
  .string()
  .trim()
  .min(1, "Add a destination URL.")
  .max(2048, "That URL is too long.")
  .refine(normalizeLinkUrlOk, "Enter a full http(s) URL, including the domain.");

export const signupSchema = z.object({
  name: z.string().trim().min(1, "Tell us your name.").max(60, "Use 60 characters or fewer."),
  username: usernameSchema,
  email: emailSchema,
  password: passwordSchema,
  acceptTerms: z.boolean().refine((value) => value === true, "Please accept the Terms and Privacy Policy."),
});

export const loginSchema = z.object({
  email: z.string().trim().max(254).min(1, "Enter your email address."),
  password: z.string().min(1, "Enter your password.").max(128),
});

export const profileSchema = z.object({
  name: z.string().trim().min(1, "Name is required.").max(60, "Use 60 characters or fewer."),
  username: usernameSchema,
  bio: z.string().trim().max(160, "Keep your bio to 160 characters or fewer."),
  avatarUrl: optionalHttpUrl,
});

export const pageSettingsSchema = z.object({
  theme: z.enum(THEME_IDS),
  buttonStyle: z.enum(BUTTON_STYLE_IDS),
  pageLayout: z.enum(LAYOUT_IDS),
  isPublished: z.boolean(),
  isIndexable: z.boolean(),
  seoTitle: z.string().trim().max(70, "Keep the SEO title to 70 characters or fewer."),
  seoDescription: z.string().trim().max(160, "Keep the SEO description to 160 characters or fewer."),
  hideBranding: z.boolean(),
});

export const leadSettingsSchema = z.object({
  collectEmails: z.boolean(),
  emailHeadline: z.string().trim().max(70, "Keep the signup headline to 70 characters or fewer."),
});

export const leadSignupSchema = z.object({
  username: usernameSchema,
  email: emailSchema,
  // Honeypot: real visitors never see or fill this field.
  company: z.string().max(200).optional(),
});

export const passwordChangeSchema = z.object({
  currentPassword: z.string().min(1, "Enter your current password.").max(128),
  newPassword: passwordSchema,
});

export const deleteAccountSchema = z.object({
  password: z.string().min(1, "Enter your password to confirm.").max(128),
});

const nullableTimestamp = z
  .union([z.number().int().min(0).max(4_102_444_800_000), z.null()])
  .optional()
  .transform((value) => value ?? null);

export const createLinkSchema = z
  .object({
    kind: z.enum(LINK_KIND_IDS),
    title: z.string().trim().min(1, "Add a title.").max(80, "Keep titles to 80 characters or fewer."),
    url: linkUrlSchema,
    description: z.string().trim().max(160, "Keep descriptions to 160 characters or fewer.").optional().default(""),
    isActive: z.boolean().optional().default(true),
    startsAt: nullableTimestamp,
    endsAt: nullableTimestamp,
  })
  .refine(
    (value) => value.kind === "mail" || !/^mailto:/i.test(value.url),
    { message: "Choose the Email link type to use a mailto: address.", path: ["url"] },
  )
  .refine(
    (value) => value.startsAt === null || value.endsAt === null || value.endsAt > value.startsAt,
    { message: "The end time must be after the start time.", path: ["endsAt"] },
  );

export const updateLinkSchema = z
  .object({
    kind: z.enum(LINK_KIND_IDS).optional(),
    title: z.string().trim().min(1, "Add a title.").max(80, "Keep titles to 80 characters or fewer.").optional(),
    url: linkUrlSchema.optional(),
    description: z.string().trim().max(160, "Keep descriptions to 160 characters or fewer.").optional(),
    isActive: z.boolean().optional(),
    startsAt: nullableTimestamp,
    endsAt: nullableTimestamp,
  })
  .refine(
    (value) => value.startsAt === null || value.endsAt === null || value.endsAt > value.startsAt,
    { message: "The end time must be after the start time.", path: ["endsAt"] },
  );

export const reorderSchema = z.object({
  ids: z.array(z.string().min(1).max(64)).min(1).max(500),
});

export const trackViewSchema = z.object({
  username: usernameSchema,
  source: z.string().trim().max(300).optional().default(""),
});

export type SignupInput = z.infer<typeof signupSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type ProfileInput = z.infer<typeof profileSchema>;
export type PageSettingsInput = z.infer<typeof pageSettingsSchema>;
export type LinkCreateInput = z.infer<typeof createLinkSchema>;
export type LinkUpdateInput = z.infer<typeof updateLinkSchema>;

export type LeadSettingsInput = z.infer<typeof leadSettingsSchema>;
