import { NextResponse } from "next/server";
import { cookies } from "next/headers";

const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

/**
 * POST /api/users/reset-password
 * 관리자 권한으로 특정 사용자의 비밀번호를 초기화합니다.
 *
 * @param {Request} request
 * @returns {NextResponse}
 */
export async function POST(request) {
  const cookieStore = cookies();
  const accessToken = cookieStore.get("access_token")?.value;

  if (!accessToken) {
    return NextResponse.json(
      { status: "error", message: "인증 토큰이 없습니다." },
      { status: 401 }
    );
  }

  try {
    const body = await request.json();

    const backendRes = await fetch(`${BACKEND_URL}/api/v1/users/reset-password`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify(body),
    });

    const json = await backendRes.json();

    if (!backendRes.ok) {
      return NextResponse.json(
        { status: "error", message: json.message || "비밀번호 초기화에 실패했습니다." },
        { status: backendRes.status }
      );
    }

    return NextResponse.json(json);
  } catch (err) {
    console.error("[api/users/reset-password] Error:", err);
    return NextResponse.json(
      { status: "error", message: "서버 오류가 발생했습니다." },
      { status: 500 }
    );
  }
}
