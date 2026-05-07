import { apiClient } from "@/lib/apiClient";

/**
 * 사용자 정보 API 서비스
 * Next.js Route Handler(/api/v1/...)를 통해 호출하여 httpOnly 쿠키를 활용합니다.
 */
export const userService = {
  /**
   * 현재 로그인된 사용자의 정보를 가져옵니다.
   * @returns {Promise<object>}
   */
  fetchUserInfo: async function() {
    const res = await apiClient.get("/api/v1/users/me");
    const json = await res.json();
    if (!res.ok) {
      throw new Error(json.message || "사용자 정보를 가져오는데 실패했습니다.");
    }
    return json.data;
  },

  /**
   * 전체 사용자 목록을 가져옵니다 (ADMIN 전용).
   * @returns {Promise<Array>}
   */
  fetchUsers: async function() {
    const res = await apiClient.get("/api/v1/users");
    const json = await res.json();
    if (!res.ok) {
      throw new Error(json.message || "사용자 목록을 가져오는데 실패했습니다.");
    }
    return json.data;
  },

  /**
   * 사용자의 권한을 업데이트합니다 (ADMIN 전용).
   * @param {number} userId
   * @param {string} role (USER, CULTURE_MANAGER, ADMIN)
   * @returns {Promise<object>}
   */
  updateUserRole: async function(userId, role) {
    const res = await apiClient.patch(`/api/v1/users/${userId}/role`, { role });
    const json = await res.json();
    if (!res.ok) {
      throw new Error(json.message || "권한 업데이트에 실패했습니다.");
    }
    return json.data;
  },

  /**
   * 사용자의 비밀번호를 강제로 초기화합니다 (ADMIN 전용).
   * @param {string} username
   * @param {string} newPassword
   * @returns {Promise<object>}
   */
  resetPassword: async function(username, newPassword) {
    const res = await apiClient.post("/api/v1/users/reset-password", {
      username,
      new_password: newPassword,
    });

    const json = await res.json();
    if (!res.ok) {
      throw new Error(json.message || "비밀번호 초기화에 실패했습니다.");
    }
    return json.data;
  },
};
