import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { site } from "@/lib/content";

export const alt = "Tanvi Jaware: DevOps & Cloud Engineer, Full-Stack & Android Developer";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OgImage() {
  const root = process.cwd();
  const [photo, serif, serifItalic] = await Promise.all([
    readFile(path.join(root, "public/images/tanvi-jaware.jpg")),
    readFile(path.join(root, "node_modules/@fontsource/fraunces/files/fraunces-latin-500-normal.woff")),
    readFile(path.join(root, "node_modules/@fontsource/fraunces/files/fraunces-latin-500-italic.woff")),
  ]);
  const src = `data:image/jpeg;base64,${photo.toString("base64")}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          background: "radial-gradient(900px 500px at 90% 0%, rgba(139,124,246,0.35), transparent 60%), radial-gradient(700px 500px at 0% 100%, rgba(70,100,255,0.25), transparent 60%), #070b1a",
          color: "#eceaf8",
          padding: "64px",
          fontFamily: "Fraunces",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", flex: 1, paddingRight: 40 }}>
          <div style={{ display: "flex", fontSize: 20, letterSpacing: 4, color: "#d9b76e", textTransform: "uppercase", fontFamily: "sans-serif" }}>
            Portfolio · Mumbai, India
          </div>
          <div style={{ display: "flex", fontSize: 92, lineHeight: 1.02, marginTop: 22 }}>{site.name}</div>
          <div style={{ display: "flex", fontSize: 30, color: "#c9b8ff", marginTop: 18, fontFamily: "sans-serif" }}>DevOps & Cloud Engineer</div>
          <div style={{ display: "flex", fontSize: 26, color: "#a8abcc", marginTop: 6, fontFamily: "sans-serif" }}>Full-Stack & Android Developer</div>
          <div style={{ display: "flex", fontSize: 30, fontStyle: "italic", marginTop: 40, color: "#eceaf8", maxWidth: 640 }}>
            {site.tagline}
          </div>
          <div style={{ display: "flex", height: 2, width: 220, marginTop: 36, background: "linear-gradient(90deg, #d9b76e, transparent)" }} />
        </div>
        <div style={{ display: "flex", alignItems: "center" }}>
          <div style={{ display: "flex", padding: 10, borderRadius: 28, background: "#f4f3f6", border: "2px solid rgba(217,183,110,0.6)", transform: "rotate(-2deg)" }}>
            <img src={src} width={360} height={432} style={{ borderRadius: 20, objectFit: "cover" }} alt="" />
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Fraunces", data: serif, style: "normal", weight: 500 },
        { name: "Fraunces", data: serifItalic, style: "italic", weight: 500 },
      ],
    },
  );
}
