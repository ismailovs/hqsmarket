/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ["@arzonqurilish/shared"],
  outputFileTracingRoot: new URL("../../", import.meta.url).pathname,
  allowedDevOrigins: [
    "*.ngrok-free.app",
    "*.ngrok-free.dev",
    "*.ngrok.app",
    "*.trycloudflare.com",
    "*.loca.lt",
  ],
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "ngrok-skip-browser-warning", value: "true" },
        ],
      },
    ];
  },
};

export default nextConfig;
