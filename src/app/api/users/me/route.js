import { NextResponse } from "next/server";
import { cookies } from "next/headers";

const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

/**
 * GET /api/users/me
 * 현재 로그인된 사용자의 정보를 FastAPI 백엔드에서 가져옵니다.
 *
 * @returns {NextResponse}
 */
export async function GET() {
  const cookieStore = cookies();
  const accessToken = cookieStore.get("access_token")?.value;

  if (!accessToken) {
    return NextResponse.json(
      { status: "error", message: "인증 토큰이 없습니다." },
      { status: 401 }
    );
  }

  try {
    const backendRes = await fetch(`${BACKEND_URL}/api/v1/users/me`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
    });

    const json = await backendRes.json();

    if (!backendRes.ok) {
      return NextResponse.json(
        { status: "error", message: json.detail || "사용자 정보를 불러오지 못했습니다." },
        { status: backendRes.status }
      );
    }

    return NextResponse.json(json);
  } catch (err) {
    console.error("[api/users/me] Error:", err);
    return NextResponse.json(
      { status: "error", message: "서버 오류가 발생했습니다." },
      { status: 500 }
    );
  }
}
