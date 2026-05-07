import { NextResponse } from "next/server";

const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
const ACCESS_TOKEN_MAX_AGE = 60 * 30; // 30분 (초)
const REFRESH_TOKEN_MAX_AGE = 60 * 60 * 24 * 7; // 7일 (초)

/**
 * POST /api/auth/login
 * 로그인 요청을 FastAPI 백엔드로 프록시하고,
 * 수신한 JWT 토큰을 httpOnly 쿠키로 저장합니다.
 *
 * @param {Request} request
 * @returns {NextResponse}
 */
export async function POST(request) {
  try {
    const body = await request.json();

    const backendRes = await fetch(`${BACKEND_URL}/api/v1/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    const json = await backendRes.json();

    if (!backendRes.ok) {
      return NextResponse.json(
        { status: "error", message: json.detail || "로그인에 실패했습니다." },
        { status: backendRes.status }
      );
    }

    const { access_token, refresh_token } = json.data;

    // access_token의 exp 클레임을 디코딩하여 만료 시각 추출 (클라이언트 인터셉터용)
    const accessPayload = JSON.parse(
      Buffer.from(access_token.split(".")[1], "base64url").toString("utf-8")
    );
    const accessExp = accessPayload.exp; // Unix timestamp (초)

    const response = NextResponse.json({
      status: "success",
      message: json.message,
      data: {
        access_token: access_token,
        refresh_token: refresh_token,
        user: {
          username: accessPayload.username,
          role: accessPayload.role,
          sub: accessPayload.sub,
        }
      },
    });

    // access_token: httpOnly 쿠키 (JS 접근 불가)
    response.cookies.set("access_token", access_token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: ACCESS_TOKEN_MAX_AGE,
      path: "/",
    });

    // refresh_token: httpOnly 쿠키 (JS 접근 불가)
    response.cookies.set("refresh_token", refresh_token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: REFRESH_TOKEN_MAX_AGE,
      path: "/",
    });

    // access_token_exp: 일반 쿠키 (클라이언트 인터셉터가 만료 확인용으로 읽음)
    response.cookies.set("access_token_exp", String(accessExp), {
      httpOnly: false,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: ACCESS_TOKEN_MAX_AGE,
      path: "/",
    });

    // user_role: 일반 쿠키. SSR 단계에서 layout 이 헤더의 초기 상태(Admin/로그아웃
    // 가시성)를 결정하기 위해 사용한다. 권한 검증은 백엔드 JWT 가 담당하므로
    // 이 쿠키는 단순 표시용이며 그대로 노출돼도 보안에 영향이 없다.
    response.cookies.set("user_role", String(accessPayload.role ?? ""), {
      httpOnly: false,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: ACCESS_TOKEN_MAX_AGE,
      path: "/",
    });

    return response;
  } catch (err) {
    console.error("[auth/login] Error:", err);
    return NextResponse.json(
      { status: "error", message: "서버 오류가 발생했습니다." },
      { status: 500 }
    );
  }
}
