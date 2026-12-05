import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const alt = "Tactora, a tactics board for football, cricket, basketball, rugby, hockey, netball, kabaddi, volleyball and more: build moves step by step and play them back.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Players on the preview pitch: [x, y] in a 520 × 340 pitch box.
const HOME: [number, number][] = [
  [34, 170], [120, 60], [110, 135], [110, 205], [120, 280],
  [215, 110], [200, 170], [215, 230], [320, 70], [345, 170], [320, 270],
];
const AWAY: [number, number][] = [[470, 170], [400, 120], [400, 220], [430, 70], [430, 270]];

export default async function Image() {
  const font = await readFile(
    join(process.cwd(), "node_modules/@fontsource/hanken-grotesk/files/hanken-grotesk-latin-700-normal.woff"),
  );

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          background: "#0b1510",
          backgroundImage:
            "radial-gradient(circle at 92% 0%, rgba(239,106,26,0.45), transparent 45%), radial-gradient(circle at 0% 100%, rgba(200,245,60,0.25), transparent 45%)",
          fontFamily: "Hanken",
          color: "#fff",
          padding: 56,
          gap: 48,
          alignItems: "center",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", width: 500 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 30 }}>
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: 10,
                background: "#21804b",
                border: "3px solid #fff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <div style={{ width: 14, height: 14, borderRadius: 7, background: "#ffc531" }} />
            </div>
            Tactora
          </div>
          <div style={{ fontSize: 66, lineHeight: 1.02, marginTop: 34, letterSpacing: -2 }}>
            Draw the move. Play it back.
          </div>
          <div style={{ fontSize: 26, color: "rgba(255,255,255,0.72)", marginTop: 26, lineHeight: 1.35 }}>
            Animated steps, space control, offside lines and team shape in metres.
          </div>
          <div
            style={{
              display: "flex",
              marginTop: 34,
              fontSize: 22,
              padding: "10px 20px",
              borderRadius: 999,
              background: "#2547e0",
              alignSelf: "flex-start",
            }}
          >
            Free multi-sport tactics board
          </div>
        </div>

        <div
          style={{
            position: "relative",
            display: "flex",
            width: 540,
            height: 360,
            borderRadius: 18,
            padding: 10,
            background: "rgba(255,255,255,0.08)",
            border: "1px solid rgba(255,255,255,0.18)",
          }}
        >
          <div
            style={{
              position: "relative",
              display: "flex",
              width: 520,
              height: 340,
              borderRadius: 8,
              background:
                "repeating-linear-gradient(90deg, #1f7a47 0px, #1f7a47 52px, #238451 52px, #238451 104px)",
              border: "3px solid rgba(255,255,255,0.85)",
            }}
          >
            <div style={{ position: "absolute", left: 257, top: 0, width: 3, height: 334, background: "rgba(255,255,255,0.85)" }} />
            <div
              style={{
                position: "absolute",
                left: 208,
                top: 117,
                width: 100,
                height: 100,
                borderRadius: 50,
                border: "3px solid rgba(255,255,255,0.85)",
              }}
            />
            <div style={{ position: "absolute", left: 0, top: 85, width: 70, height: 164, border: "3px solid rgba(255,255,255,0.85)", borderLeft: "none" }} />
            <div style={{ position: "absolute", right: 0, top: 85, width: 70, height: 164, border: "3px solid rgba(255,255,255,0.85)", borderRight: "none" }} />
            {HOME.map(([x, y], i) => (
              <div
                key={`h${i}`}
                style={{
                  position: "absolute",
                  left: x - 13,
                  top: y - 13,
                  width: 26,
                  height: 26,
                  borderRadius: 13,
                  background: "#d8432b",
                  border: "3px solid #fff",
                  boxShadow: "0 4px 8px rgba(0,0,0,0.45)",
                }}
              />
            ))}
            {AWAY.map(([x, y], i) => (
              <div
                key={`a${i}`}
                style={{
                  position: "absolute",
                  left: x - 13,
                  top: y - 13,
                  width: 26,
                  height: 26,
                  borderRadius: 13,
                  background: "#2443c9",
                  border: "3px solid #fff",
                  boxShadow: "0 4px 8px rgba(0,0,0,0.45)",
                }}
              />
            ))}
            <div style={{ position: "absolute", left: 352, top: 160, width: 14, height: 14, borderRadius: 7, background: "#fff" }} />
          </div>
        </div>
      </div>
    ),
    { ...size, fonts: [{ name: "Hanken", data: font, weight: 700, style: "normal" }] },
  );
}
