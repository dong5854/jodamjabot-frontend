import { apiClient } from "@/lib/apiClient";

export const userService = {
    /**
     * 현재 로그인된 사용자의 정보를 서버에서 가져옵니다.
     * @returns {Promise<{id: number, username: string, role: string}>}
     */
    async fetchUserInfo() {
        const response = await apiClient.get('/api/v1/users/me');
        if (!response.ok) {
            throw new Error('사용자 정보를 가져오는 데 실패했습니다.');
        }
        const json = await response.json();
        return json.data;
    }
};
