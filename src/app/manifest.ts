import type { MetadataRoute } from "next";
import { site } from "@/lib/content";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${site.name} Portfolio`,
    short_name: "Tanvi Jaware",
    description: site.headline,
    start_url: "/",
    display: "standalone",
    background_color: "#070b1a",
    theme_color: "#070b1a",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
