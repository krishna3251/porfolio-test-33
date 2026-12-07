/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "cdn.jsdelivr.net",
        pathname: "/gh/krishna3251/porfolio-test-33@main/public/**",
      },
    ],
    formats: ["image/avif", "image/webp"],
    qualities: [72, 75],
    minimumCacheTTL: 60 * 60 * 24 * 30,
    deviceSizes: [640, 750, 828, 1080, 1200, 1440, 1920],
    imageSizes: [24, 32, 48, 64, 96, 128, 192, 256, 384],
  },
  // The deployment includes selected artwork locally; older gallery URLs
  // still use /images for originals that are served from the repository.
  async rewrites() {
    return {
      fallback: [{
        source: "/images/:filename.png",
        destination: "https://cdn.jsdelivr.net/gh/krishna3251/porfolio-test-33@main/public/images/:filename.png",
      }],
    };
  },
  poweredByHeader: false,
  compress: true,
};

export default nextConfig;
