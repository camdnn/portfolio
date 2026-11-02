import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The resume moved to a clean URL; keep previously shared links working.
  async redirects() {
    return [
      {
        source: "/images/Resume%20-%20Camden%20Mann.pdf",
        destination: "/camden-mann-resume.pdf",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
