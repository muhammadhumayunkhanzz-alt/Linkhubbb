/**
 * End-to-end browser smoke check for Linkhub (Playwright + Chromium).
 *
 * Usage:
 *   CHECK_BASE_URL=http://127.0.0.1:3000 npm run check:browser
 *
 * Needs a running dev server (`next dev`, where the labelled payment simulator
 * is enabled). Creates a throwaway account, runs the flows, deletes it again
 * and writes screenshots to artifacts/.
 */
import { createRequire } from "node:module";
import { mkdirSync } from "node:fs";
import path from "node:path";

const require = createRequire(import.meta.url);
const { chromium } = require("/opt/freecode-tools/node_modules/playwright");

const BASE = (process.env.CHECK_BASE_URL || "http://127.0.0.1:3000").replace(/\/+$/, "");
const OUT = path.resolve("artifacts");
mkdirSync(OUT, { recursive: true });

const CHROMIUM = process.env.FREECODE_CHROMIUM_PATH || "/usr/lib/chromium/chromium-headless-shell";
const stamp = Date.now().toString(36);
const ACCOUNT = {
  name: "Tester Flow",
  username: `tester-${stamp}`,
  email: `tester-${stamp}@example.com`,
  password: "LinkhubTest123",
};
const LINK_A = `Fresh link ${stamp}`;
const LINK_A_EDITED = `Edited link ${stamp}`;

let passed = 0;
const failures = [];

function ok(label, condition, detail = "") {
  if (condition) {
    passed += 1;
    console.log(`PASS ${label}${detail ? ` — ${detail}` : ""}`);
  } else {
    failures.push(label);
    console.log(`FAIL ${label}${detail ? ` — ${detail}` : ""}`);
  }
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function go(page, route) {
  const response = await page.goto(BASE + route, { waitUntil: "load", timeout: 60000 });
  return response;
}

async function waitHydrated(page, selector) {
  await page.waitForFunction(
    (sel) => {
      const el = document.querySelector(sel);
      return Boolean(el) && Object.keys(el).some((key) => key.startsWith("__reactFiber"));
    },
    selector,
    { timeout: 45000 },
  );
}

async function waitToast(page, pattern) {
  await page.waitForFunction(
    (source) => {
      const flags = source.slice(1, -1).split("|");
      return Array.from(document.querySelectorAll(".toast")).some((toast) =>
        flags.some((flag) => new RegExp(flag, "i").test(toast.textContent || "")),
      );
    },
    `/${pattern}/`,
    { timeout: 20000 },
  );
}

async function noOverflow(page) {
  return page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);
}

async function wrappedButtons(page) {
  return page.evaluate(() => {
    const bad = [];
    for (const el of Array.from(document.querySelectorAll(".btn"))) {
      const style = getComputedStyle(el);
      const rect = el.getBoundingClientRect();
      if (style.display === "none" || style.visibility === "hidden" || rect.width === 0 || rect.height === 0) continue;
      if (!(el.textContent || "").trim()) continue;
      const lineHeight = parseFloat(style.lineHeight) || parseFloat(style.fontSize) * 1.2;
      const contentHeight = el.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom);
      if (contentHeight > lineHeight * 1.45) bad.push(`${(el.textContent || "").trim().slice(0, 40)} (${Math.round(contentHeight)}px / ${Math.round(lineHeight)}px)`);
    }
    return bad;
  });
}

async function main() {
  const browser = await chromium.launch({
    executablePath: CHROMIUM,
    args: ["--no-sandbox", "--disable-dev-shm-usage"],
  });
  const desktop = await browser.newPage({ viewport: { width: 1320, height: 900 } });
  const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const consoleErrors = [];
  for (const page of [desktop, mobile]) {
    page.on("pageerror", (error) => consoleErrors.push(`pageerror: ${error.message}`));
    page.on("console", (message) => {
      if (message.type() === "error") consoleErrors.push(`console: ${message.text().slice(0, 200)}`);
    });
  }

  // ---------- Public pages ----------
  for (const [route, shot] of [["/", "landing-desktop"], ["/pricing", "pricing-desktop"], ["/privacy", null], ["/terms", null]]) {
    const response = await go(desktop, route);
    await waitHydrated(desktop, "header, main, footer");
    ok(`${route} loads (200)`, response.status() === 200, String(response.status()));
    ok(`${route} has no horizontal overflow`, await noOverflow(desktop));
    const wrapped = await wrappedButtons(desktop);
    ok(`${route} buttons stay on one line`, wrapped.length === 0, wrapped.join("; "));
    if (shot) await desktop.screenshot({ path: `${OUT}/${shot}.png` });
    if (route === "/") {
      const exploreLinks = await desktop.evaluate(() => document.querySelectorAll('a[href="/explore"]').length);
      ok("no Explore links on landing", exploreLinks === 0);
    }
  }

  const gone = await go(desktop, "/explore");
  ok("Explore page removed (404)", gone.status() === 404, String(gone.status()));
  ok("no Explore links on 404 page", (await desktop.evaluate(() => document.querySelectorAll('a[href="/explore"]').length)) === 0);

  for (const username of ["maya", "lebo", "arjun"]) {
    const response = await go(desktop, `/u/${username}`);
    await waitHydrated(desktop, ".profile-shell");
    const info = await desktop.evaluate(() => {
      const shell = document.querySelector(".profile-shell");
      return {
        status: Boolean(shell),
        links: document.querySelectorAll(".profile-link").length,
        theme: shell?.getAttribute("data-theme"),
        buttonStyle: shell?.getAttribute("data-button-style"),
        layout: shell?.getAttribute("data-layout"),
        overflow: document.documentElement.scrollWidth <= window.innerWidth + 1,
      };
    });
    ok(`/u/${username} renders`, response.status() === 200 && info.links > 0, JSON.stringify(info));
  }
  const lebo = await go(desktop, "/u/lebo");
  await waitHydrated(desktop, ".profile-shell");
  const leboStyle = await desktop.evaluate(() => {
    const shell = document.querySelector(".profile-shell");
    return {
      theme: shell?.getAttribute("data-theme"),
      buttonStyle: shell?.getAttribute("data-button-style"),
      layout: shell?.getAttribute("data-layout"),
      radius: getComputedStyle(document.querySelector(".profile-link")).borderRadius,
      branding: document.querySelectorAll(".profile-footer").length,
    };
  });
  ok("/u/lebo uses Noir + grid + pill, no badge", lebo.status() === 200 && leboStyle.theme === "midnight" && leboStyle.layout === "grid" && leboStyle.buttonStyle === "pill" && leboStyle.branding === 0, JSON.stringify(leboStyle));
  await desktop.screenshot({ path: `${OUT}/profile-lebo-desktop.png` });
  ok("/u/lebo (Premium demo) shows the email signup box", lebo.status() === 200 && (await desktop.locator(".profile-signup").count()) === 1);
  const maya = await go(desktop, "/u/maya");
  ok("/u/maya shows branding badge and no signup box", maya.status() === 200 && (await desktop.locator(".profile-footer").count()) === 1 && (await desktop.locator(".profile-signup").count()) === 0);
  await desktop.screenshot({ path: `${OUT}/profile-maya.png` });

  // ---------- Mobile landing / menu ----------
  await go(mobile, "/");
  await waitHydrated(mobile, ".menu-toggle");
  ok("mobile landing has no horizontal overflow", await noOverflow(mobile));
  await mobile.locator(".menu-toggle").click();
  await mobile.waitForSelector("#mobile-menu", { timeout: 10000 });
  const menuLinks = await mobile.locator("#mobile-menu a").allInnerTexts();
  ok("mobile menu opens without Explore", menuLinks.length >= 4 && !menuLinks.some((text) => /explore/i.test(text)), menuLinks.join(" | "));
  await mobile.screenshot({ path: `${OUT}/landing-mobile-menu.png` });
  await mobile.locator(".menu-toggle").click();

  // ---------- Sign up ----------
  await go(desktop, "/signup");
  await waitHydrated(desktop, ".auth-form");
  await desktop.fill("#name", ACCOUNT.name);
  await desktop.fill("#username", ACCOUNT.username);
  await desktop.fill("#email", ACCOUNT.email);
  await desktop.fill("#password", ACCOUNT.password);
  await desktop.locator(".auth-form input[type=checkbox]").check();
  await desktop.locator(".auth-form button[type=submit]").click();
  await desktop.waitForURL("**/dashboard**", { timeout: 45000 });
  await waitHydrated(desktop, ".dash-app");
  ok("sign-up creates account and opens dashboard", desktop.url().includes("/dashboard"));
  ok("dashboard greets the new user", (await desktop.locator(".welcome-banner").innerText()).includes("Tester"), await desktop.locator(".page-head h1").innerText());
  await desktop.screenshot({ path: `${OUT}/dashboard-desktop.png`, fullPage: true });

  // ---------- Links ----------
  await go(desktop, "/dashboard/links");
  await waitHydrated(desktop, ".links-toolbar");
  await desktop.getByRole("button", { name: /Add.*link/i }).first().click();
  await desktop.waitForSelector(".modal");
  await desktop.fill("#link-title", LINK_A);
  await desktop.fill("#link-url", "https://example.com/tester");
  await desktop.locator(".modal button[type=submit]").click();
  await waitToast(desktop, "Link added");
  ok("add link", (await desktop.locator(".links-list .link-row").count()) === 1);

  await desktop.locator(`button[aria-label="Edit ${LINK_A}"]`).click();
  await desktop.waitForSelector(".modal");
  await desktop.fill("#link-title", LINK_A_EDITED);
  await desktop.locator(".modal button[type=submit]").click();
  await waitToast(desktop, "Link updated");
  ok("edit link", (await desktop.locator(".links-list").innerText()).includes(LINK_A_EDITED));

  await desktop.locator(`button[aria-label="Edit ${LINK_A_EDITED}"]`).click();
  await desktop.waitForSelector(".modal");
  await desktop.fill("#link-title", LINK_A);
  await desktop.locator(".modal button[type=submit]").click();
  await waitToast(desktop, "Link updated");

  // second link, then reorder it up
  await desktop.getByRole("button", { name: /Add.*link/i }).first().click();
  await desktop.waitForSelector(".modal");
  await desktop.fill("#link-title", "Second link");
  await desktop.fill("#link-url", "https://example.com/second");
  await desktop.locator(".modal button[type=submit]").click();
  await waitToast(desktop, "Link added");
  await desktop.waitForFunction(() => document.querySelectorAll(".links-list .link-row").length === 2, null, { timeout: 15000 });
  const reorder = desktop.waitForResponse((response) => response.url().includes("/api/links/reorder") && response.ok(), { timeout: 15000 });
  await desktop.locator('button[aria-label="Move Second link up"]').click();
  await reorder;
  await sleep(400);
  const order = await desktop.locator(".links-list .link-row strong").allInnerTexts();
  ok("reorder link", order[0] === "Second link", order.join(" | "));

  const pauseResponse = desktop.waitForResponse((response) => /\/api\/links\//.test(response.url()) && response.request().method() === "PATCH" && response.ok(), { timeout: 15000 });
  await desktop.locator(`button[aria-label="Pause Second link"]`).click();
  await pauseResponse;
  await waitToast(desktop, "paused");
  ok("pause link", (await desktop.locator(".link-row.is-muted").count()) === 1);
  await desktop.screenshot({ path: `${OUT}/dashboard-links.png`, fullPage: true });

  await desktop.reload({ waitUntil: "load" });
  await waitHydrated(desktop, ".links-toolbar");
  const persistedOrder = await desktop.locator(".links-list .link-row strong").allInnerTexts();
  const statusText = await desktop.locator(".links-list .link-row").first().innerText();
  ok("links persist after reload", persistedOrder.join("|") === "Second link|" + LINK_A && /paused/i.test(statusText), `${persistedOrder.join(" | ")} status=${/paused/i.test(statusText)}`);

  // ---------- Settings (free) ----------
  await go(desktop, "/dashboard/settings");
  await waitHydrated(desktop, ".settings-form");
  await desktop.fill("#set-bio", "Bio saved by the browser check.");
  await desktop.locator(".settings-form button[type=submit]").first().click();
  await waitToast(desktop, "Profile updated");
  ok("profile save works", (await desktop.locator(".toast").last().innerText()).includes("Profile updated"));

  const paperDisabled = await desktop.locator('input[name="theme"][value="paper"]').isDisabled();
  const midnightDisabled = await desktop.locator('input[name="theme"][value="midnight"]').isDisabled();
  const pillDisabled = await desktop.locator('input[name="buttonStyle"][value="pill"]').isDisabled();
  ok("free plan locks premium themes/styles server-rendered", paperDisabled && midnightDisabled && pillDisabled, JSON.stringify({ paperDisabled, midnightDisabled, pillDisabled }));
  const pageSettingsForm = desktop.locator("section[aria-labelledby='page-settings-title']");
  await pageSettingsForm.locator("button[type=submit]").click();
  await waitToast(desktop, "Page settings saved");
  ok("page settings save works (free)", true);
  const lockedApi = await desktop.request.patch(`${BASE}/api/account/page`, {
    headers: { Origin: BASE },
    data: { theme: "midnight", buttonStyle: "rounded", pageLayout: "classic", isPublished: true, isIndexable: true, seoTitle: "", seoDescription: "", hideBranding: false },
  });
  ok("server rejects premium look on free plan (402)", lockedApi.status() === 402, String(lockedApi.status()));

  // ---------- Audience (free plan) ----------
  await go(desktop, "/dashboard/audience");
  await waitHydrated(desktop, ".audience-locked");
  ok("free plan sees the Audience upgrade pitch", (await desktop.locator(".audience-locked").isVisible()) && (await desktop.getByRole("link", { name: /Unlock email signups/i }).count()) === 1);
  ok("Audience link is in the dashboard navigation", (await desktop.locator('a.dash-nav-link[href="/dashboard/audience"]').count()) === 1);
  const freeLeadSettings = await desktop.request.patch(`${BASE}/api/leads/settings`, { headers: { Origin: BASE }, data: { collectEmails: true, emailHeadline: "Join my list" } });
  ok("server blocks signup-box settings on free plan (402)", freeLeadSettings.status() === 402, String(freeLeadSettings.status()));
  const freeLeadExport = await desktop.request.get(`${BASE}/api/leads/export`, { headers: { Origin: BASE } });
  ok("server blocks signup CSV export on free plan (402)", freeLeadExport.status() === 402, String(freeLeadExport.status()));
  const freeLeadPost = await desktop.request.post(`${BASE}/api/leads`, { headers: { Origin: BASE }, data: { username: ACCOUNT.username, email: "visitor@example.com" } });
  ok("public signup endpoint refuses pages without the box (404)", freeLeadPost.status() === 404, String(freeLeadPost.status()));
  await go(desktop, `/u/${ACCOUNT.username}`);
  await waitHydrated(desktop, ".profile-shell");
  ok("free public profile has no signup box", (await desktop.locator(".profile-signup").count()) === 0);
  await desktop.screenshot({ path: `${OUT}/dashboard-settings.png`, fullPage: true });

  // ---------- Analytics (free) ----------
  await go(desktop, "/dashboard/analytics");
  await waitHydrated(desktop, ".range-row");
  const pills = (await desktop.locator(".range-pill").allInnerTexts()).map((text) => text.trim());
  ok("free analytics shows 7, 30 and 90 days", pills.some((t) => t.includes("7")) && pills.some((t) => t.includes("30")) && pills.some((t) => t.includes("90")), pills.join(", "));
  ok("free analytics has no locked range pills", (await desktop.locator(".range-pill.is-locked").count()) === 0);
  ok("free analytics shows traffic sources", await desktop.getByRole("heading", { name: /Traffic sources/i }).isVisible());
  ok("free analytics CSV button visible", await desktop.locator(".range-export").isVisible());
  const freeCsv = await desktop.evaluate(async () => {
    const response = await fetch("/api/analytics/export?range=90");
    const text = await response.text();
    return { status: response.status, type: response.headers.get("content-type") || "", range: /"Range \(days\)","90"/.test(text) };
  });
  ok("free plan CSV export works for 90 days", freeCsv.status === 200 && /csv/.test(freeCsv.type) && freeCsv.range, JSON.stringify(freeCsv));
  await go(desktop, "/dashboard/analytics?range=90");
  await waitHydrated(desktop, ".range-row");
  ok("free plan can open 90-day range", (await desktop.locator(".range-pill.is-active").innerText()).includes("90"));
  await desktop.screenshot({ path: `${OUT}/dashboard-analytics-free.png`, fullPage: true });

  // ---------- Billing (free) ----------
  await go(desktop, "/dashboard/billing");
  await waitHydrated(desktop, ".plan-card");
  const payButton = desktop.getByRole("button", { name: /Get Premium for \$4\.99/i });
  ok("billing Pay button is disabled until Payfast is configured", (await payButton.count()) === 1 && (await payButton.isDisabled()));
  const mockButton = desktop.getByRole("button", { name: /Simulated payment/i });
  ok("labelled local payment simulator is available in dev", (await mockButton.count()) === 1);
  const billingCopy = await desktop.locator(".dash-content").innerText();
  ok("billing says once-off / no renewal", /once-off/i.test(billingCopy) && /never renews/i.test(billingCopy) && !/per month|30 days|renews automatically on/i.test(billingCopy));
  await desktop.screenshot({ path: `${OUT}/dashboard-billing.png`, fullPage: true });

  await mockButton.click();
  await waitToast(desktop, "Simulated payment complete");
  await desktop.waitForFunction(() => /Premium is unlocked on your account/i.test(document.body.innerText), null, { timeout: 30000 });
  ok("simulated upgrade unlocks Premium", true);
  ok("premium invoices show lifetime unlock", /Unlocked for good/.test(await desktop.locator(".pay-table").innerText()));
  await desktop.reload({ waitUntil: "load" });
  await waitHydrated(desktop, ".plan-card");
  ok("Premium stays unlocked after reload", (await desktop.getByRole("button", { name: /Premium unlocked/i }).count()) === 1 && (await desktop.locator(".pay-table").innerText()).includes("Unlocked for good"));
  await desktop.screenshot({ path: `${OUT}/dashboard-billing-premium.png`, fullPage: true });

  await go(desktop, "/dashboard/analytics?range=90");
  await waitHydrated(desktop, ".range-row");
  const premiumCsv = await desktop.evaluate(async () => {
    const response = await fetch("/api/analytics/export?range=90");
    return { status: response.status, type: response.headers.get("content-type") || "" };
  });
  ok("analytics + CSV still work after unlock", (await desktop.locator(".range-pill.is-active").innerText()).includes("90") && premiumCsv.status === 200 && /csv/.test(premiumCsv.type), JSON.stringify(premiumCsv));
  await desktop.screenshot({ path: `${OUT}/dashboard-analytics-premium.png`, fullPage: true });

  // ---------- Premium look on the public profile ----------
  await go(desktop, "/dashboard/settings");
  await waitHydrated(desktop, ".settings-form");
  const shell = await desktop.request.patch(`${BASE}/api/account/page`, {
    headers: { Origin: BASE },
    data: { theme: "midnight", buttonStyle: "pill", pageLayout: "grid", isPublished: true, isIndexable: true, seoTitle: "", seoDescription: "", hideBranding: true },
  });
  ok("server accepts premium look after unlock", shell.status() === 200, String(shell.status()));
  await desktop.reload({ waitUntil: "load" });
  await waitHydrated(desktop, ".settings-form");
  ok("settings UI unlocks premium options", !(await desktop.locator('input[name="theme"][value="midnight"]').isDisabled()));

  await go(desktop, `/u/${ACCOUNT.username}`);
  await waitHydrated(desktop, ".profile-shell");
  const publicStyle = await desktop.evaluate(() => {
    const node = document.querySelector(".profile-shell");
    const link = document.querySelector(".profile-link");
    return {
      theme: node?.getAttribute("data-theme"),
      buttonStyle: node?.getAttribute("data-button-style"),
      layout: node?.getAttribute("data-layout"),
      radius: link ? getComputedStyle(link).borderRadius : "",
      branding: document.querySelectorAll(".profile-footer").length,
      links: document.querySelectorAll(".profile-link").length,
      overflow: document.documentElement.scrollWidth <= window.innerWidth + 1,
    };
  });
  ok("premium profile uses Noir + pill + grid + no badge", publicStyle.theme === "midnight" && publicStyle.buttonStyle === "pill" && publicStyle.layout === "grid" && publicStyle.branding === 0 && parseFloat(publicStyle.radius) > 100, JSON.stringify(publicStyle));
  ok("premium profile shows only the live link", publicStyle.links === 1);
  ok("premium profile has no horizontal overflow", publicStyle.overflow);
  await desktop.screenshot({ path: `${OUT}/profile-tester.png` });

  const href = await desktop.locator(".profile-link").first().getAttribute("href");
  const click = await desktop.request.get(BASE + href, { maxRedirects: 0 });
  ok("profile link click redirects (302) to destination", click.status() === 302 && click.headers().location === "https://example.com/tester", `${click.status()} ${click.headers().location}`);

  // ---------- Audience (Premium) ----------
  await go(desktop, "/dashboard/audience");
  await waitHydrated(desktop, "#audience-collect");
  ok("premium Audience page shows signup-box controls", (await desktop.locator("#audience-collect").count()) === 1 && (await desktop.locator("#audience-headline").count()) === 1);
  await desktop.locator("#audience-collect").check();
  await desktop.fill("#audience-headline", "Studio news, straight to your inbox");
  await desktop.locator(".settings-form button[type=submit]").click();
  await waitToast(desktop, "Signup box saved");
  ok("signup-box settings save", true);

  await go(desktop, `/u/${ACCOUNT.username}`);
  await waitHydrated(desktop, ".profile-signup");
  ok("premium profile shows the signup box with the custom headline", (await desktop.locator(".profile-signup-title").innerText()).includes("Studio news"));
  await desktop.fill(".profile-signup input[type=email]", "visitor-one@example.com");
  await desktop.locator(".profile-signup button[type=submit]").click();
  await desktop.waitForSelector(".profile-signup-done", { timeout: 15000 });
  ok("visitor can sign up with an email", /on the list/i.test(await desktop.locator(".profile-signup-done").innerText()));
  await desktop.reload({ waitUntil: "load" });
  await waitHydrated(desktop, ".profile-signup");
  await desktop.fill(".profile-signup input[type=email]", "visitor-two@example.com");
  await desktop.locator(".profile-signup button[type=submit]").click();
  await desktop.waitForSelector(".profile-signup-done", { timeout: 15000 });
  await desktop.reload({ waitUntil: "load" });
  await waitHydrated(desktop, ".profile-signup");
  await desktop.fill(".profile-signup input[type=email]", "not-an-email");
  await desktop.locator(".profile-signup button[type=submit]").click();
  ok("signup box rejects an invalid email", /valid email/i.test(await desktop.locator(".profile-signup-error").innerText()));
  await desktop.screenshot({ path: `${OUT}/profile-tester.png` });

  await go(desktop, "/dashboard/audience");
  await waitHydrated(desktop, ".leads-table");
  const leadRows = await desktop.locator(".leads-table tbody tr").allInnerTexts();
  ok("signups appear in the Audience dashboard", leadRows.length === 2 && leadRows.some((row) => row.includes("visitor-one@example.com")) && leadRows.some((row) => row.includes("visitor-two@example.com")), `${leadRows.length} rows`);
  const leadExport = await desktop.request.get(`${BASE}/api/leads/export`, { headers: { Origin: BASE } });
  const leadCsv = await leadExport.text();
  ok("signup CSV export lists the emails", leadExport.status() === 200 && /csv/.test(leadExport.headers()["content-type"] || "") && leadCsv.includes("visitor-one@example.com") && leadCsv.includes("visitor-two@example.com"), `status=${leadExport.status()}`);
  await desktop.screenshot({ path: `${OUT}/dashboard-audience.png`, fullPage: true });
  await desktop.locator('button[aria-label="Delete visitor-one@example.com"]').click();
  await waitToast(desktop, "Signup removed");
  await desktop.waitForFunction(() => document.querySelectorAll(".leads-table tbody tr").length === 1, null, { timeout: 15000 });
  ok("signup can be removed from the dashboard", !(await desktop.locator(".leads-table").innerText()).includes("visitor-one@example.com"));

  // ---------- Logout / login persistence ----------
  await go(desktop, "/dashboard");
  await waitHydrated(desktop, ".dash-app");
  const logoutResponse = desktop.waitForResponse((response) => response.url().includes("/api/auth/logout"), { timeout: 15000 });
  await desktop.locator('button[aria-label="Sign out"]').click();
  await logoutResponse;
  await desktop.waitForURL((url) => !url.pathname.startsWith("/dashboard"), { timeout: 20000 });
  const afterLogout = await go(desktop, "/dashboard");
  ok("dashboard redirects to login after logout", afterLogout.url().includes("/login"), afterLogout.url());

  await waitHydrated(desktop, ".auth-form");
  await desktop.fill("#email", ACCOUNT.email);
  await desktop.fill("#password", ACCOUNT.password);
  await desktop.locator(".auth-form button[type=submit]").click();
  await desktop.waitForURL("**/dashboard**", { timeout: 45000 });
  ok("login works with the created account", desktop.url().includes("/dashboard"));
  await go(desktop, "/dashboard/billing");
  await waitHydrated(desktop, ".plan-card");
  ok("premium persists after logout + login", /Premium is unlocked on your account/i.test(await desktop.locator(".dash-content").innerText()));

  // ---------- Mobile dashboard ----------
  await mobile.context().addCookies(await desktop.context().cookies());
  await go(mobile, "/dashboard");
  await waitHydrated(mobile, ".dash-app");
  ok("mobile dashboard has no horizontal overflow", await noOverflow(mobile));
  ok("mobile bottom nav visible", await mobile.locator(".dash-bottomnav").isVisible());
  const bottomWrapped = await mobile.evaluate(() =>
    Array.from(document.querySelectorAll(".dash-bottom-link")).filter((el) => el.getBoundingClientRect().height > 70).length,
  );
  ok("mobile bottom nav labels stay compact", bottomWrapped === 0);
  await mobile.screenshot({ path: `${OUT}/dashboard-mobile.png`, fullPage: true });
  await go(mobile, "/dashboard/billing");
  await waitHydrated(mobile, ".plan-card");
  ok("mobile billing has no horizontal overflow", await noOverflow(mobile));
  await go(mobile, "/dashboard/links");
  await waitHydrated(mobile, ".links-toolbar");
  ok("mobile links page has no horizontal overflow", await noOverflow(mobile));
  await go(mobile, "/dashboard/audience");
  await waitHydrated(mobile, ".leads-table");
  ok("mobile audience page has no horizontal overflow", await noOverflow(mobile));
  await mobile.screenshot({ path: `${OUT}/dashboard-audience-mobile.png`, fullPage: true });
  await mobile.screenshot({ path: `${OUT}/dashboard-links-mobile.png`, fullPage: true });
  // Fresh, signed-out mobile page for the login screen.
  const guestMobile = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await go(guestMobile, "/login");
  await waitHydrated(guestMobile, ".auth-form");
  ok("mobile login has no horizontal overflow and one-line buttons", (await noOverflow(guestMobile)) && (await wrappedButtons(guestMobile)).length === 0);
  await guestMobile.screenshot({ path: `${OUT}/login-mobile.png`, fullPage: true });
  await guestMobile.close();

  // ---------- Demo account login ----------
  const logout2 = desktop.waitForResponse((response) => response.url().includes("/api/auth/logout"), { timeout: 15000 });
  await desktop.locator('button[aria-label="Sign out"]').first().click();
  await logout2;
  await sleep(700);
  await go(desktop, "/login");
  await waitHydrated(desktop, ".auth-form");
  await desktop.fill("#email", "maya@example.com");
  await desktop.fill("#password", "LinkhubDemo1");
  await desktop.locator(".auth-form button[type=submit]").click();
  await desktop.waitForURL("**/dashboard**", { timeout: 45000 });
  ok("demo account (maya, Free) can log in", /Maya/.test(await desktop.locator(".page-head h1").innerText()));
  await desktop.screenshot({ path: `${OUT}/login.png` });

  // ---------- Cleanup ----------
  // Sign in as the throwaway account once more (its UI sessions were signed
  // out above), then delete it with its own short-lived session.
  const relogin = await desktop.request.post(`${BASE}/api/auth/login`, {
    headers: { Origin: BASE },
    data: { email: ACCOUNT.email, password: ACCOUNT.password },
  });
  const freshCookie = (relogin.headers()["set-cookie"] || "").match(/linkhub_session=([a-f0-9]+)/i)?.[1] || "";
  if (relogin.ok() && freshCookie) {
    const removed = await desktop.request.delete(`${BASE}/api/account`, {
      headers: { Origin: BASE, Cookie: `linkhub_session=${freshCookie}` },
      data: { password: ACCOUNT.password },
    });
    if (removed.status() !== 200) console.log(`WARN cleanup failed for throwaway account: ${removed.status()}`);
    else console.log("CLEANUP throwaway account deleted");
  } else {
    console.log(`WARN cleanup login failed (${relogin.status()}); throwaway account not removed`);
  }

  const serious = consoleErrors.filter((line) => !/favicon|Download the React DevTools|404 \(Not Found\)/i.test(line));
  ok("no browser console or page errors", serious.length === 0, serious.slice(0, 4).join(" || "));

  await browser.close();
}

main()
  .catch((error) => {
    failures.push(`script crashed: ${error.message}`);
    console.error("CRASH", error);
  })
  .finally(() => {
    console.log(`SUMMARY passed=${passed} failed=${failures.length}`);
    if (failures.length) console.log("ISSUES " + failures.join(" | "));
    process.exit(failures.length ? 1 : 0);
  });
