import { ImageResponse } from "next/og";

export const alt = "DC Decoded — Every DC Story, Explained";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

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
          padding: "80px",
          color: "#F8FAFC",
          backgroundColor: "#070911",
          border: "2px solid #1E2740",
        }}
      >
        <div
          style={{
            display: "flex",
            color: "#F8FAFC",
            fontSize: 28,
            letterSpacing: 8,
            textTransform: "uppercase",
          }}
        >
          DC Decoded
        </div>
        <div
          style={{
            display: "flex",
            marginTop: 24,
            fontSize: 76,
            fontWeight: 700,
            letterSpacing: -2,
          }}
        >
          Every DC Story,
        </div>
        <div
          style={{
            display: "flex",
            fontSize: 76,
            fontWeight: 700,
            letterSpacing: -2,
          }}
        >
          Explained.
        </div>
        <div
          style={{
            display: "flex",
            marginTop: 28,
            color: "#A8B3C7",
            fontSize: 26,
          }}
        >
          A spoiler-safe guide to DC comics and screen stories
        </div>
      </div>
    ),
    size
  );
}
