/** @type {import('next').NextConfig} */
const nextConfig = {
  // Đảm bảo MSW service worker có thể hoạt động đúng
  async headers() {
    return [
      {
        source: "/mockServiceWorker.js",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=0, must-revalidate",
          },
        ],
      },
    ];
  },
};

export default nextConfig; 