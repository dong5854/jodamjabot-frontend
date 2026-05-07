/**
 * authService.js
 * 인증 관련 API 호출을 담당하는 서비스 레이어.
 * Next.js Route Handler를 통해 요청하여 httpOnly 쿠키를 활용합니다.
 */

const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export const authService = {
  /**
   * 로그인 요청. 성공 시 httpOnly 쿠키에 토큰이 저장됩니다.
   * @param {{ username: string, password: string }} credentials
   * @returns {Promise<{ username: string, role: string, sub: string }>}
   */
  async login({ username, password }) {
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
      credentials: "include",
    });

    const json = await res.json();

    if (!res.ok) {
      throw new Error(json.message || "로그인에 실패했습니다.");
    }

    return json.data; // { username, role, sub }
  },

  /**
   * 회원가입 요청.
   * @param {{ username: string, password: string, group_id: number }} payload
   * @returns {Promise<object>} 생성된 사용자 정보
   */
  async signup({ username, password, group_id }) {
    const res = await fetch("/api/auth/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password, group_id }),
    });

    const json = await res.json();

    if (!res.ok) {
      throw new Error(json.message || "회원가입에 실패했습니다.");
    }

    return json.data;
  },

  /**
   * 로그아웃. 서버사이드에서 쿠키를 만료 처리합니다.
   * @returns {Promise<void>}
   */
  async logout() {
    await fetch("/api/auth/logout", {
      method: "POST",
      credentials: "include",
    });
  },

  /**
   * 그룹 목록을 조회합니다 (회원가입 폼에서 사용).
   * 공개 엔드포인트이므로 인증 불필요.
   * @returns {Promise<Array<{ id: number, name: string }>>}
   */
  async fetchGroups() {
    const res = await fetch(`${BACKEND_URL}/api/v1/groups`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
    });

    const json = await res.json();

    if (!res.ok) {
      throw new Error(json.detail || "그룹 목록을 불러오지 못했습니다.");
    }

    return json.data; // Array<{ id, name, ... }>
  },
};
