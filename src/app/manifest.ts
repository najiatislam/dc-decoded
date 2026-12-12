import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "DC Decoded",
    short_name: "DC Decoded",
    description:
      "Every DC story, explained. Beginner-first continuity guides, comic-to-screen fidelity comparisons, and spoiler-shielded lore.",
    start_url: "/",
    display: "standalone",
    background_color: "#090D16",
    theme_color: "#2563EB",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
  };
}
