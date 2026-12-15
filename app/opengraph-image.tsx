import { ImageResponse } from "next/og";

export const alt = "CareForAll – Free Health Guidance for Everyone";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Social sharing image, generated at build time.
export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: 80,
          background: "linear-gradient(135deg, #10b981 0%, #0f766e 100%)",
          color: "#ffffff",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", fontSize: 88, fontWeight: 800 }}>CareForAll</div>
        <div style={{ display: "flex", fontSize: 44, marginTop: 16 }}>Free Health Guidance for Everyone.</div>
        <div style={{ display: "flex", fontSize: 30, marginTop: 48, opacity: 0.92 }}>
          Free AI health checkup · No sign-up · Privacy first
        </div>
      </div>
    ),
    size
  );
}
