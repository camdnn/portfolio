import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The resume lives at /resume.pdf; keep previously shared URLs working.
  async redirects() {
    return ["/camden-mann-resume.pdf", "/images/Resume%20-%20Camden%20Mann.pdf"].map((source) => ({
      source,
      destination: "/resume.pdf",
      permanent: true,
    }));
  },
};

export default nextConfig;
