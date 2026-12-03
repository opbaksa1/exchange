import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 기존 사이트의 URL 형태(/blogs/slug/)와 동일하게 trailing slash 유지.
  // /blogs/slug → /blogs/slug/ 로 308 리다이렉트됩니다. (확장자가 있는 파일 경로는 제외)
  trailingSlash: true,
  poweredByHeader: false,
  compress: true,
  reactStrictMode: true,
  experimental: {
    // 이미지 업로드(서버 액션) 허용 용량: 최대 8MB 파일 + 여유
    serverActions: { bodySizeLimit: "10mb" },
  },
  // 컨테이너/자체 서버 배포 시 권장
  output: "standalone",
  images: {
    formats: ["image/avif", "image/webp"],
  },
  async headers() {
    return [
      {
        source: "/admin/:path*",
        headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
          { key: "Cache-Control", value: "no-store" },
          { key: "X-Frame-Options", value: "DENY" },
        ],
      },
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
    ];
  },
  // 도메인 정규화(www → non-www 등)는 보통 CDN/Nginx 레벨에서 301 처리하는 것을 권장합니다.
  // 앱에서 처리해야 한다면 redirects()에 host 조건(has)으로 추가하세요.
};

export default nextConfig;
