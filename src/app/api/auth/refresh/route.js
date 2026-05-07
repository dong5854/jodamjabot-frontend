import { NextResponse } from "next/server";

const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
const ACCESS_TOKEN_MAX_AGE = 60 * 30; // 30분
const REFRESH_TOKEN_MAX_AGE = 60 * 60 * 24 * 7; // 7일

/**
 * POST /api/auth/refresh
 * refresh_token httpOnly 쿠키를 읽어 FastAPI 백엔드에서 새 토큰 쌍을 발급받고,
 * 쿠키를 갱신합니다.
 *
 * @param {Request} request
 * @returns {NextResponse}
 */
export async function POST(request) {
  try {
    // httpOnly 쿠키에서 refresh_token을 서버사이드로 읽음
    const cookieHeader = request.headers.get("cookie") || "";
    const refreshToken = parseCookie(cookieHeader, "refresh_token");

    if (!refreshToken) {
      return NextResponse.json(
        { status: "error", message: "리프레시 토큰이 없습니다." },
        { status: 401 }
      );
    }

    const backendRes = await fetch(`${BACKEND_URL}/api/v1/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refresh_token: refreshToken }),
    });

    const json = await backendRes.json();

    if (!backendRes.ok) {
      // refresh 실패 → 쿠키 삭제 후 401 반환
      const errResponse = NextResponse.json(
        { status: "error", message: json.detail || "토큰 갱신에 실패했습니다." },
        { status: 401 }
      );
      errResponse.cookies.delete("access_token");
      errResponse.cookies.delete("refresh_token");
      errResponse.cookies.delete("access_token_exp");
      errResponse.cookies.delete("user_role");
      return errResponse;
    }

    const { access_token, refresh_token } = json.data;

    const accessPayload = JSON.parse(
      Buffer.from(access_token.split(".")[1], "base64url").toString("utf-8")
    );
    const accessExp = accessPayload.exp;

    const response = NextResponse.json({
      status: "success",
      message: "토큰이 갱신되었습니다.",
      data: {
        access_token: access_token,
        user: {
          username: accessPayload.username,
          role: accessPayload.role,
          sub: accessPayload.sub,
        }
      }
    });

    response.cookies.set("access_token", access_token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: ACCESS_TOKEN_MAX_AGE,
      path: "/",
    });

    response.cookies.set("refresh_token", refresh_token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: REFRESH_TOKEN_MAX_AGE,
      path: "/",
    });

    response.cookies.set("access_token_exp", String(accessExp), {
      httpOnly: false,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: ACCESS_TOKEN_MAX_AGE,
      path: "/",
    });

    response.cookies.set("user_role", String(accessPayload.role ?? ""), {
      httpOnly: false,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: ACCESS_TOKEN_MAX_AGE,
      path: "/",
    });

    return response;
  } catch (err) {
    console.error("[auth/refresh] Error:", err);
    return NextResponse.json(
      { status: "error", message: "서버 오류가 발생했습니다." },
      { status: 500 }
    );
  }
}

/**
 * 쿠키 문자열에서 특정 키의 값을 파싱합니다.
 * @param {string} cookieStr
 * @param {string} key
 * @returns {string | null}
 */
function parseCookie(cookieStr, key) {
  const match = cookieStr
    .split(";")
    .map((c) => c.trim())
    .find((c) => c.startsWith(`${key}=`));
  return match ? decodeURIComponent(match.split("=").slice(1).join("=")) : null;
}
