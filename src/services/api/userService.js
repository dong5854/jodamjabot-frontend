/**
 * 사용자 정보 API 서비스 껍데기 (Mock API)
 * 실제 백엔드가 연동될 때 내부의 로직을 진짜 fetch나 axios 호출로 교체하시면 됩니다.
 */
export const userService = {
    /**
     * 현재 로그인된 사용자의 정보를 서버에서 가져옵니다.
     * @returns {Promise<{userId: string, userRole: string, userSection: string}>}
     */
    async fetchUserInfo() {
        // 실제 API의 네트워크 지연시간을 흉내내기 위한 딜레이 (0.5초)
        return new Promise((resolve) => {
            setTimeout(() => {
                resolve({
                    userId: 'sjng',
                    userRole: 'admin',
                    userSection: 'GSCM',
                });
            }, 500);
        });
    }
};
