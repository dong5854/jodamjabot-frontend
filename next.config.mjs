/** @type {import('next').NextConfig} */
const nextConfig = {
  /**
   * Dev 전용 헤더.
   * - Chrome 이 soft reload 시 `/_next` 정적 chunk 를 디스크/메모리 캐시에서
   *   재사용하면서 이전 빌드의 RSC manifest 와 현재 webpack chunk 사이에
   *   module ID mismatch 가 일어나
   *   "Cannot read properties of undefined (reading 'call')" 가 발생했다.
   * - Safari 는 같은 상황에서 캐시를 덜 공격적으로 써서 문제가 안 났다.
   * - 이 헤더로 dev 에서는 항상 신선한 chunk 를 받도록 강제한다.
   * - production 에서는 no-op (조건부로 빈 배열 반환).
   */
  async rewrites() {
    return [
      {
        source: "/api/v1/:path*",
        destination: `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"}/api/v1/:path*`,
      },
    ];
  },

  async headers() {
    if (process.env.NODE_ENV !== "development") return [];
    return [
      {
        source: "/_next/:path*",
        headers: [
          { key: "Cache-Control", value: "no-store, must-revalidate" },
        ],
      },
    ];
  },
};

export default nextConfig;
