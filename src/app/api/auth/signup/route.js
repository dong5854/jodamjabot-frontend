import { NextResponse } from "next/server";

const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

/**
 * POST /api/auth/signup
 * 회원가입 요청을 FastAPI 백엔드로 프록시합니다.
 *
 * @param {Request} request
 * @returns {NextResponse}
 */
export async function POST(request) {
  try {
    const body = await request.json();

    const backendRes = await fetch(`${BACKEND_URL}/api/v1/auth/signup`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    const json = await backendRes.json();

    if (!backendRes.ok) {
      return NextResponse.json(
        { status: "error", message: json.detail || "회원가입에 실패했습니다." },
        { status: backendRes.status }
      );
    }

    return NextResponse.json(
      { status: "success", message: json.message, data: json.data },
      { status: 201 }
    );
  } catch (err) {
    console.error("[auth/signup] Error:", err);
    return NextResponse.json(
      { status: "error", message: "서버 오류가 발생했습니다." },
      { status: 500 }
    );
  }
}
