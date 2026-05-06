import { NextResponse } from "next/server";

/**
 * Next.js Middleware - 라우트 가드
 *
 * - 보호된 경로: access_token_exp 쿠키가 없으면 /login으로 리다이렉트
 * - 인증된 사용자가 /login, /signup 접근 시 /chat으로 리다이렉트
 */

/** 인증 없이 접근 가능한 공개 경로 (prefix 매칭) */
const PUBLIC_PATHS = ["/login", "/signup", "/api/auth", "/api/v1", "/_next", "/favicon.ico"];

/** 로그인 후 기본 이동 경로 */
const DEFAULT_AFTER_LOGIN = "/chat";

/**
 * @param {import("next/server").NextRequest} request
 */
export function middleware(request) {
  const { pathname } = request.nextUrl;

  // 공개 경로는 미들웨어 통과
  const isPublic = PUBLIC_PATHS.some((p) => pathname.startsWith(p));

  const accessTokenExp = request.cookies.get("access_token_exp")?.value;
  const isAuthenticated = !!accessTokenExp && isTokenValid(accessTokenExp);

  // 인증된 사용자가 로그인/회원가입 페이지 접근 시 → 메인으로
  if (isAuthenticated && (pathname === "/login" || pathname === "/signup")) {
    return NextResponse.redirect(new URL(DEFAULT_AFTER_LOGIN, request.url));
  }

  // 미인증 사용자가 보호된 경로 접근 시 → 로그인으로
  if (!isAuthenticated && !isPublic) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

/**
 * access_token_exp 값(Unix timestamp, 초)이 아직 유효한지 확인합니다.
 * @param {string} expStr
 * @returns {boolean}
 */
function isTokenValid(expStr) {
  const exp = parseInt(expStr, 10);
  if (isNaN(exp)) return false;
  const nowSec = Math.floor(Date.now() / 1000);
  return exp > nowSec;
}

export const config = {
  matcher: [
    /*
     * 다음 경로를 제외한 모든 경로에 미들웨어 적용:
     * - _next/static (정적 파일)
     * - _next/image (이미지 최적화)
     * - favicon.ico, icon.svg, apple-icon.* (App Router 파일 컨벤션 아이콘)
     * - robots.txt, sitemap.xml, manifest.*
     */
    "/((?!_next/static|_next/image|favicon\\.ico|icon\\.svg|apple-icon|robots\\.txt|sitemap\\.xml|manifest).*)",
  ],
};
