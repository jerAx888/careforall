import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "CareForAll – Free AI Health Checkup",
    short_name: "CareForAll",
    description: "Free Health Guidance for Everyone.",
    start_url: "/",
    display: "standalone",
    background_color: "#f1fbf7",
    theme_color: "#0f766e",
    icons: [{ src: "/logo.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
