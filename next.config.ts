import type { NextConfig } from "next";

// Builds a fully static site into /out, which Netlify serves directly.
const config: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
};

export default config;
