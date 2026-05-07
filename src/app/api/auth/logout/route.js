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

  const cookieOptions = {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 0,
    expires: new Date(0),
    path: "/",
  };

  response.cookies.set("access_token", "", cookieOptions);
  response.cookies.set("refresh_token", "", cookieOptions);
  
  // access_token_exp / user_role 는 클라이언트에서도 읽어야 하므로 httpOnly: false
  response.cookies.set("access_token_exp", "", {
    ...cookieOptions,
    httpOnly: false,
  });
  response.cookies.set("user_role", "", {
    ...cookieOptions,
    httpOnly: false,
  });

  return response;
}
