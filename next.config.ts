import type { NextConfig } from "next";
const cloudflareBuild = process.env.CLOUDFLARE_BUILD === "1";
const config: NextConfig = {
  poweredByHeader: false,
  devIndicators: false,
  ...(cloudflareBuild && {
    images: { unoptimized: true },
    transpilePackages: ["@prisma/client"],
    // The Worker must import precompiled WASM instead of compiling it from disk.
    turbopack: { resolveAlias: { "@prisma/client": "@prisma/client/wasm.js" } },
    // Keep the compiled Prisma chunk in .next, not unrelated source WASM traced by Turbopack.
    outputFileTracingExcludes: {
      "/*": ["./node_modules/**/*.wasm", "./node_modules/.prisma/**/*.wasm"],
    },
  }),
  async headers() {
    return [{ source: "/:path*", headers: [
      {key:"X-Content-Type-Options",value:"nosniff"},
      {key:"Referrer-Policy",value:"strict-origin-when-cross-origin"},
      {key:"X-Frame-Options",value:"DENY"},
      {key:"Permissions-Policy",value:"camera=(), microphone=(), geolocation=()"},
    ] }];
  },
};
export default config;
