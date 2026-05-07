"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { authService } from "@/features/auth/services/authService";

// Context 생성
const UserContext = createContext(undefined);

/**
 * access_token_exp 쿠키에서 만료 시각을 읽어 유효 여부를 확인합니다.
 * @returns {boolean}
 */
function checkIsAuthenticated() {
  if (typeof document === "undefined") return false;
  const match = document.cookie
    .split("; ")
    .find((row) => row.startsWith("access_token_exp="));
  if (!match) return false;
  const exp = parseInt(match.split("=")[1], 10);
  if (isNaN(exp)) return false;
  return exp > Math.floor(Date.now() / 1000);
}


/**
 * 전역 사용자 상태 제공자 (Provider)
 * app/layout.js 최상단에 감싸서 사용합니다.
 * @param {{ children: React.ReactNode }} props
 */
export function UserProvider({ children }) {

  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const [isAdminMode, setIsAdminMode] = useState(false);

  // 앱 초기화 시 인증 쿠키와 로컬 스토리지를 함께 보고 로그인 상태를 복원한다.
  // 쿠키가 없거나 만료됐다면 localStorage / sessionStorage 잔존 데이터는 신뢰할 수
  // 없으므로 비우고 비-로그인 상태로 둔다 (로그아웃 직후 또는 토큰 만료 후 유저
  // 데이터만 남아 헤더가 잘못된 상태를 보여 주는 것을 방지).
  useEffect(() => {
    const authed = checkIsAuthenticated();
    if (!authed) {
      try {
        localStorage.removeItem("user");
        localStorage.removeItem("accessToken");
        sessionStorage.removeItem("jodami_user");
      } catch {
        // storage 접근 실패는 무시 (private mode 등)
      }
      setUser(null);
      setIsLoading(false);
      return;
    }

    const storedUser = localStorage.getItem("user") || sessionStorage.getItem("jodami_user");
    if (storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser);
        setUser({
          userId: parsedUser.id || (typeof parsedUser.userId === 'number' ? parsedUser.userId : null) || parsedUser.username,
          username: parsedUser.username,
          userRole: parsedUser.userRole || parsedUser.role,
          sub: parsedUser.sub,
        });
      } catch {
        setUser(null);
      }
    } else {
      // 쿠키는 있지만 스토리지가 없는 경우
      setUser({ userId: null, userRole: null });
    }

    async function initAuth() {
      if (checkIsAuthenticated()) {
        const storedUser = sessionStorage.getItem("jodami_user");
        if (storedUser) {
          try {
            setUser(JSON.parse(storedUser));
          } catch {
            setUser({ userId: null, userRole: null });
          }
        } else {
          // 쿠키는 있지만 sessionStorage가 없는 경우: /users/me 호출해 복구 시도
          try {
            const { apiClient } = await import("@/lib/apiClient");
            const res = await apiClient.get("/api/v1/users/me");
            if (res.ok) {
              const result = await res.json();
              const userData = {
                userId: result.data.id,
                username: result.data.username,
                userRole: result.data.role,
                userSection: result.data.group?.name
              };
              setUser(userData);
              sessionStorage.setItem("jodami_user", JSON.stringify(userData));
            } else {
              setUser({ userId: null, userRole: null });
            }
          } catch (err) {
            console.error("사용자 정보 복구 실패:", err);
            setUser({ userId: null, userRole: null });
          }
        }
      }
      setIsLoading(false);
    }
    initAuth();
  }, []);

  /**
   * 로그인 성공 후 사용자 정보를 Context에 저장합니다.
   * @param {{ userId: string, userRole: string, sub?: string }} userInfo
   */
  const login = useCallback((userInfo) => {
    setUser(userInfo);
    // localStorage 저장은 이미 useAuth에서 수행하므로 여기선 상태 반영만 집중해도 되나, 
    // 동기화를 위해 중복 방어
    sessionStorage.setItem("jodami_user", JSON.stringify(userInfo));
  }, []);

  /**
   * 사용자 정보 부분 업데이트
   * @param {Partial<{ userId: string, userRole: string }>} newInfo
   */
  const updateUserInfo = useCallback((newInfo) => {
    setUser((prev) => {
      const updated = { ...prev, ...newInfo };
      sessionStorage.setItem("jodami_user", JSON.stringify(updated));
      return updated;
    });
  }, []);

  /**
   * 로그아웃: httpOnly 쿠키 삭제 요청 후 상태 초기화
   */
  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } catch (err) {
      console.error("로그아웃 오류:", err);
    } finally {
      setUser(null);
      setIsAdminMode(false);
      sessionStorage.removeItem("jodami_user");
      window.location.href = "/login";
    }
  }, []);

  const toggleAdminMode = useCallback(() => {
    setIsAdminMode((prev) => !prev);
  }, []);

  const value = {
    user,
    userId: user?.userId ?? null,
    userRole: user?.userRole ?? null,
    userSection: user?.userSection ?? null,
    // user 객체가 세팅됐다는 것 자체가 "쿠키 기반 인증이 유효하다"는 뜻.
    // userId 가 null/undefined 인 경로(JWT 필드 불일치, sessionStorage 누락 시 최소 인증)에서도
    // 로그인 상태로 올바르게 인식되도록 명시적 플래그로 노출.
    isAuthenticated: user !== null,
    isLoading,
    isAdminMode: (user?.userRole === 'ADMIN' || user?.userRole === 'CULTURE_MANAGER' || user?.userRole === 'CHANGE_MANAGER') ? isAdminMode : false,
    setUser,
    login,
    updateUserInfo,
    logout,
    toggleAdminMode,
  };

  return (
    <UserContext.Provider value={value}>{children}</UserContext.Provider>
  );
}

/**
 * 전역 사용자 정보에 접근하는 커스텀 훅
 * @returns {{
 *   user: { userId: string | null, userRole: string | null } | null,
 *   userId: string | null,
 *   userRole: string | null,
 *   userSection: string | null,
 *   isAuthenticated: boolean,
 *   isAdminMode: boolean,
 *   isLoading: boolean,
 *   login: Function,
 *   updateUserInfo: Function,
 *   logout: Function,
 *   toggleAdminMode: Function,
 * }}
 */
export function useUser() {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error("useUser must be used within a UserProvider");
  }
  return context;
}
