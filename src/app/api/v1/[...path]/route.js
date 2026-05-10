import { NextResponse } from "next/server";

const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export const dynamic = "force-dynamic";

/**
 * 범용 API 프록시 핸들러
 * Next.js Route Handler를 통해 들어오는 모든 /api/v1/* 요청을 FastAPI 백엔드로 포워딩합니다.
 * 이 때, httpOnly 쿠키에 저장된 access_token을 읽어 Authorization 헤더에 주입합니다.
 */
async function proxyRequest(request, { params }) {
  const { path } = params; // [...path] 배열
  const apiPath = path.join("/");
  
  // URL 생성 (쿼리 파라미터 유지)
  const url = new URL(request.url);
  const backendUrl = `${BACKEND_URL}/api/v1/${apiPath}${url.search}`;
  console.log(`[Proxy] ${request.method} /api/v1/${apiPath} -> ${backendUrl}`);

  // 쿠키에서 access_token 추출
  const cookieHeader = request.headers.get("cookie") || "";
  const accessToken = request.cookies.get("access_token")?.value;

  // 헤더 구성
  const headers = new Headers(request.headers);
  // 호스트 관련 헤더 제거 (백엔드 서버 호스트와 충돌 방지)
  headers.delete("host");
  headers.delete("origin");
  headers.delete("referer");
  headers.delete("cookie"); // 원본 쿠키 제거 (Authorization 헤더로 대체됨)

  if (accessToken) {
    headers.set("Authorization", `Bearer ${accessToken}`);
  }

  // 요청 옵션 구성
  const init = {
    method: request.method,
    headers: headers,
    // Next.js에서 proxy 시 duplex 옵션 필요
    duplex: "half",
  };

  // 본문이 있는 경우(POST, PUT, PATCH 등)
  if (request.method !== "GET" && request.method !== "HEAD") {
    // Next.js 14+ 에서는 request.body 스트림을 직접 넘길 수 있습니다.
    init.body = request.body;
  }

  try {
    const backendRes = await fetch(backendUrl, init);

    // 응답을 그대로 클라이언트로 전달 (스트림 방식)
    const responseHeaders = new Headers(backendRes.headers);
    responseHeaders.delete("content-encoding"); // 클라이언트-서버 간 압축 충돌 방지
    
    // 401 에러인 경우 더 명확히 로깅
    if (backendRes.status === 401) {
      console.error(`[Proxy] 401 Unauthorized from backend for ${backendUrl}`);
    }

    // mutation 직후 stale data 가 표시되지 않도록 모든 응답을 no-store 로 둔다.
    // (이전에는 board/posts 등에 짧은 stale 캐시를 허용했으나, 새로 만든
    // 투표가 board 에 즉시 반영되지 않는 부작용이 있어 일괄 차단한다.)
    responseHeaders.set("Cache-Control", "no-store, no-cache, must-revalidate, proxy-revalidate");
    responseHeaders.set("Pragma", "no-cache");
    responseHeaders.set("Expires", "0");

    return new NextResponse(backendRes.body, {
      status: backendRes.status,
      statusText: backendRes.statusText,
      headers: responseHeaders,
    });
  } catch (error) {
    console.error(`[API Proxy Error] ${request.method} /api/v1/${apiPath}:`, error);
    return NextResponse.json(
      { status: "error", message: "백엔드 서버와 통신할 수 없습니다." },
      { status: 502 }
    );
  }
}

export const GET = proxyRequest;
export const POST = proxyRequest;
export const PUT = proxyRequest;
export const PATCH = proxyRequest;
export const DELETE = proxyRequest;
export const OPTIONS = proxyRequest;
