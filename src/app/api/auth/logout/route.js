import { NextResponse } from "next/server";

/**
 * POST /api/auth/logout
 * access_token, refresh_token, access_token_exp 쿠키를 만료시켜 로그아웃 처리합니다.
 *
 * @returns {NextResponse}
 */
export async function POST() {
  const response = NextResponse.json({
    status: "success",
    message: "로그아웃 되었습니다.",
  });

  response.cookies.set("access_token", "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 0,
    path: "/",
  });

  response.cookies.set("refresh_token", "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 0,
    path: "/",
  });

  response.cookies.set("access_token_exp", "", {
    httpOnly: false,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 0,
    path: "/",
  });

  return response;
}
