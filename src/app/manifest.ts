import type { MetadataRoute } from "next";

/** Lets phones install the app, which then opens without any browser bars. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Today Countdown",
    short_name: "2027",
    description: "A live countdown to 2027, made yours.",
    start_url: "/",
    display: "fullscreen",
    display_override: ["fullscreen", "standalone"],
    orientation: "portrait",
    background_color: "#120d17",
    theme_color: "#120d17",
    icons: [{ src: "/icon-512.png", sizes: "512x512", type: "image/png" }, { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" }],
  };
}
