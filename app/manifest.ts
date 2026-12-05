import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Tactora | Football tactics board",
    short_name: "Tactora",
    description: "Build football, cricket, basketball, rugby, hockey, netball, kabaddi, volleyball and more moves step by step and play them back. Works offline.",
    start_url: "/board",
    scope: "/",
    display: "standalone",
    orientation: "any",
    background_color: "#0a1024",
    theme_color: "#0a1024",
    categories: ["sports", "education", "productivity"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
