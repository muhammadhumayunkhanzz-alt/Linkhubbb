import { ImageResponse } from "next/og";

// Monochrome brand cards. Hex values keep Satori's colour parser happy.
const INK = "#0a0a0a";
const PRIMARY = "#141414";
const PRIMARY_DARK = "#000000";
const SOFT = "#262626";
const PAPER = "#fafafa";
const BRIGHT = "#2e2e2e";

export function renderBrandOgCard(): ImageResponse {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          position: "relative",
          overflow: "hidden",
          padding: "64px 72px",
          background: `linear-gradient(135deg, ${PRIMARY} 0%, ${PRIMARY_DARK} 100%)`,
          color: PAPER,
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            position: "absolute",
            width: 520,
            height: 520,
            borderRadius: 9999,
            background: BRIGHT,
            opacity: 0.35,
            right: -160,
            top: -180,
            display: "flex",
          }}
        />
        <div
          style={{
            position: "absolute",
            width: 330,
            height: 330,
            borderRadius: 9999,
            background: SOFT,
            opacity: 0.14,
            right: 180,
            bottom: -190,
            display: "flex",
          }}
        />

        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div
            style={{
              width: 62,
              height: 62,
              borderRadius: 20,
              background: PAPER,
              color: PRIMARY,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 40,
              fontWeight: 900,
            }}
          >
            L
          </div>
          <div style={{ display: "flex", fontSize: 38, fontWeight: 800, letterSpacing: -0.8 }}>Linkhub</div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 24, maxWidth: 980 }}>
          <div
            style={{
              display: "flex",
              alignSelf: "flex-start",
              padding: "10px 20px",
              borderRadius: 9999,
              background: PAPER,
              color: PRIMARY,
              fontSize: 24,
              fontWeight: 700,
            }}
          >
            linkhubbb.vercel.app
          </div>
          <div style={{ display: "flex", fontSize: 94, fontWeight: 900, letterSpacing: -4, lineHeight: 0.98 }}>
            One link.
          </div>
          <div style={{ display: "flex", fontSize: 94, fontWeight: 900, letterSpacing: -4, lineHeight: 0.98 }}>
            Your whole world.
          </div>
          <div style={{ display: "flex", fontSize: 30, opacity: 0.9 }}>
            Every link you share, one beautiful page, real click insights.
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: 26 }}>
          <div style={{ display: "flex", opacity: 0.9 }}>Free forever · Premium $4.99 once-off</div>
          <div
            style={{
              display: "flex",
              padding: "14px 28px",
              borderRadius: 9999,
              background: PAPER,
              color: INK,
              fontWeight: 800,
            }}
          >
            Claim your page
          </div>
        </div>
      </div>
    ),
    { width: 1200, height: 630 },
  );
}

export function renderProfileOgCard(input: {
  name: string;
  username: string;
  bio: string;
  linkTitles: string[];
}): ImageResponse {
  const initials = input.name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

  const chips = input.linkTitles.slice(0, 3);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          position: "relative",
          overflow: "hidden",
          padding: "60px 72px",
          background: `linear-gradient(150deg, ${PRIMARY} 0%, ${PRIMARY_DARK} 100%)`,
          color: PAPER,
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            position: "absolute",
            width: 560,
            height: 560,
            borderRadius: 9999,
            background: BRIGHT,
            opacity: 0.32,
            right: -190,
            top: -230,
            display: "flex",
          }}
        />

        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div
            style={{
              width: 54,
              height: 54,
              borderRadius: 18,
              background: PAPER,
              color: PRIMARY,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 34,
              fontWeight: 900,
            }}
          >
            L
          </div>
          <div style={{ display: "flex", fontSize: 34, fontWeight: 800 }}>Linkhub</div>
          <div
            style={{
              display: "flex",
              marginLeft: "auto",
              padding: "10px 20px",
              borderRadius: 9999,
              background: SOFT,
              color: PAPER,
              fontSize: 22,
              fontWeight: 700,
            }}
          >
            linkhubbb.vercel.app/u/{input.username}
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 34 }}>
          <div
            style={{
              width: 156,
              height: 156,
              borderRadius: 9999,
              background: SOFT,
              color: PAPER,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 64,
              fontWeight: 900,
              flexShrink: 0,
            }}
          >
            {initials || "L"}
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10, maxWidth: 800 }}>
            <div style={{ display: "flex", fontSize: 76, fontWeight: 900, letterSpacing: -2.5, lineHeight: 1.02 }}>
              {input.name.slice(0, 44)}
            </div>
            <div style={{ display: "flex", fontSize: 30, opacity: 0.88 }}>@{input.username}</div>
            {input.bio ? (
              <div style={{ display: "flex", fontSize: 28, opacity: 0.92, lineHeight: 1.3 }}>
                {input.bio.slice(0, 110)}
              </div>
            ) : null}
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          {chips.length ? (
            chips.map((title) => (
              <div
                key={title}
                style={{
                  display: "flex",
                  padding: "16px 26px",
                  borderRadius: 18,
                  background: PAPER,
                  color: INK,
                  fontSize: 25,
                  fontWeight: 700,
                  maxWidth: 340,
                }}
              >
                {title.slice(0, 24)}
              </div>
            ))
          ) : (
            <div style={{ display: "flex", fontSize: 28, opacity: 0.9 }}>All my links in one place.</div>
          )}
          <div style={{ display: "flex", marginLeft: "auto", fontSize: 25, opacity: 0.86 }}>Made with Linkhub</div>
        </div>
      </div>
    ),
    { width: 1200, height: 630 },
  );
}
