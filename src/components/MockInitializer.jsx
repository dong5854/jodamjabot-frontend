"use client";
import { useEffect } from "react";

/**
 * 전역 Mock 모드 제어기
 * true로 설정 시, 앱 실행 즉시 가짜 Admin 권한을 브라우저에 강제 주입하여
 * 로그인 없이 모든 페이지에 접속 가능하도록 만듭니다.
 */
export const MOCK_MODE = false;

export function MockInitializer() {
    useEffect(() => {
        if (!MOCK_MODE) {
            // 이전에 심어둔 Mock 데이터가 하나라도 남아있다면 청소 (진짜 로그인 세션 보호)
            const hasMockToken = localStorage.getItem("accessToken") === "mock-admin-token";
            const hasMockUser = sessionStorage.getItem("jodami_user")?.includes("admin_mock");

            if (hasMockToken || hasMockUser) {
                localStorage.removeItem("accessToken");
                sessionStorage.removeItem("jodami_user");
                document.cookie = "access_token_exp=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";

                if (window.location.pathname !== "/login") {
                    window.location.href = "/login";
                }
            }
            return;
        }

        // 1. 임시 토큰 주입 (useChat, apiClient 등 통과용)
        localStorage.setItem("accessToken", "mock-admin-token");

        // 2. 임시 유저 정보 주입 (UserContext 통과용)
        const mockUser = {
            userId: "admin_mock",
            username: "관리자(Mock)",
            role: "admin",
            userRole: "admin",
            sub: "GS"
        };
        sessionStorage.setItem("jodami_user", JSON.stringify(mockUser));

        // 3. 임시 쿠키 주입 (middleware.js 통과용)
        const exp = Math.floor(Date.now() / 1000) + 60 * 60 * 24; // 1일 뒤
        document.cookie = `access_token_exp=${exp}; path=/;`;

        // 4. 만약 쿠키가 없어서 미들웨어가 튕겨내어 로그인 페이지에 떨어졌다면, 즉시 챗 페이지로 이동
        if (window.location.pathname === "/login") {
            window.location.replace("/chat");
        }
    }, []);

    return null;
}
