import { NextResponse } from "next/server";
import { cookies } from "next/headers";

const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

/**
 * PATCH /api/users/[id]/role
 * 특정 사용자의 권한을 변경합니다.
 *
 * @param {Request} request
 * @param {{ params: { id: string } }} context
 * @returns {NextResponse}
 */
export async function PATCH(request, { params }) {
  const { id } = params;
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

    const backendRes = await fetch(`${BACKEND_URL}/api/v1/users/${id}/role`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify(body),
    });

    const json = await backendRes.json();

    if (!backendRes.ok) {
      return NextResponse.json(
        { status: "error", message: json.detail || "권한 변경에 실패했습니다." },
        { status: backendRes.status }
      );
    }

    return NextResponse.json(json);
  } catch (err) {
    console.error(`[api/users/${id}/role] Error:`, err);
    return NextResponse.json(
      { status: "error", message: "서버 오류가 발생했습니다." },
      { status: 500 }
    );
  }
}
