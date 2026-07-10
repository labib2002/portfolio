import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import path from "node:path";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Abderrahman Labib, Data & Automation Engineer";

type OgFont = {
  name: string;
  data: Buffer | ArrayBuffer;
  weight: 100 | 200 | 300 | 400 | 500 | 600 | 700 | 800 | 900;
  style: "normal" | "italic";
};

export default async function OpengraphImage() {
  let fonts: OgFont[] | undefined;

  try {
    const [fraunces, mono] = await Promise.all([
      readFile(path.join(process.cwd(), "assets", "fonts", "Fraunces-600.ttf")),
      readFile(path.join(process.cwd(), "assets", "fonts", "IBMPlexMono-500.ttf")),
    ]);
    fonts = [
      { name: "Fraunces", data: fraunces, weight: 600, style: "normal" },
      { name: "PlexMono", data: mono, weight: 500, style: "normal" },
    ];
  } catch {
    fonts = undefined; // fall back to the default face rather than failing the build
  }

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 84px",
          backgroundColor: "#0E1B1E",
          backgroundImage:
            "radial-gradient(760px 480px at 88% -10%, rgba(79,176,165,0.16), transparent 62%), radial-gradient(600px 420px at -8% 110%, rgba(232,161,60,0.10), transparent 58%)",
          color: "#F2EDE4",
          position: "relative",
        }}
      >
        {/* contour rings */}
        {[420, 320, 230, 150].map((d, i) => (
          <div
            key={d}
            style={{
              position: "absolute",
              right: -60,
              top: -40,
              width: d,
              height: d * 0.88,
              borderRadius: 9999,
              border: `1.5px solid rgba(79,176,165,${0.12 + i * 0.05})`,
            }}
          />
        ))}
        <div
          style={{
            position: "absolute",
            right: 116,
            top: 118,
            width: 14,
            height: 14,
            borderRadius: 9999,
            backgroundColor: "#E8A13C",
          }}
        />

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              fontFamily: "PlexMono",
              fontSize: 24,
              letterSpacing: 4,
              color: "#E8A13C",
              textTransform: "uppercase",
            }}
          >
            Data &amp; Automation Engineer
          </div>
          <div
            style={{
              fontFamily: "Fraunces",
              fontSize: 118,
              lineHeight: 1.02,
              marginTop: 28,
              letterSpacing: -2,
            }}
          >
            Abderrahman
          </div>
          <div
            style={{
              fontFamily: "Fraunces",
              fontSize: 118,
              lineHeight: 1.02,
              letterSpacing: -2,
              display: "flex",
            }}
          >
            Labib<span style={{ color: "#E8A13C" }}>.</span>
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontFamily: "PlexMono",
            fontSize: 22,
            color: "#9AAFA9",
          }}
        >
          <span>Cairo · open to Gulf relocation</span>
          <span>github.com/labib2002</span>
        </div>
      </div>
    ),
    { ...size, fonts },
  );
}
