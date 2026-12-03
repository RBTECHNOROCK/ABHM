import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      { protocol: "https", hostname: "api.qrserver.com" },
      { protocol: "https", hostname: "upload.wikimedia.org" },
    ],
  },

  // Proxy all /api/* requests from frontend (:3000) to backend (:5001).
  // This makes cookies "same origin" from the browser's point of view,
  // so the mahasabha_session cookie flows on every request with no CORS.
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: "http://localhost:5001/api/:path*",
      },
    ];
  },
};

export default nextConfig;