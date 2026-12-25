import type { MetadataRoute } from "next";
export default (): MetadataRoute.Manifest => ({ id: "/painel", name: "Our Story 2028", short_name: "Our Story", lang: "pt-BR", start_url: "/painel", scope: "/", display: "standalone", background_color: "#722F42", theme_color: "#722F42",
  icons: [{ src: "/icon-192.png", sizes: "192x192", type: "image/png" }, { src: "/icon-512.png", sizes: "512x512", type: "image/png" }, { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" }] });
