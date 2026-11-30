import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Santa Tracker",
    short_name: "Santa",
    description: "Track Santa live and see when he'll reach your town.",
    start_url: "/",
    display: "standalone",
    background_color: "#0b3a2a",
    theme_color: "#0b3a2a",
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
    ],
  };
}
