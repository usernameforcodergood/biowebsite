import type { NextConfig } from "next";
import { ON_HOLD } from "./src/content/projects";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    // Files attached to a project request arrive inside it (4 MB together, see
    // FILE_LIMITS). Vercel itself stops at 4.5 MB.
    serverActions: { bodySizeLimit: "4.5mb" },
  },
  async redirects() {
    // Addresses from earlier versions of the site.
    const moved: Record<string, string> = {
      "/developer": "/",
      "/workshop": "/",
      "/projects": "/#work",
      "/about": "/#about",
      "/beyond": "/#about",
      "/notes": "/",
      "/notes/:slug": "/",
      "/projects/field-journal": "/projects/this-site",
      "/projects/it-consulting-site": "/#work",
      ...Object.fromEntries(ON_HOLD.map((slug) => [`/projects/${slug}`, "/#work"])),
    };
    return Object.entries(moved).map(([source, destination]) => ({ source, destination, permanent: false }));
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
  images: {
    formats: ["image/avif", "image/webp"],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
