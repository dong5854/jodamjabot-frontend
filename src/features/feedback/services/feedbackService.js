import { apiClient } from "@/lib/apiClient";

export const feedbackService = {
  /**
   * 행사 피드백(Like/한줄평)을 제출합니다.
   * @param {string|number} eventId 행사 ID
   * @param {Object} data { isLiked: boolean, comment: string }
   * @returns {Promise<Object>}
   */
  submitFeedback: async (eventId, data) => {
    try {
      // apiClient를 통해 /api/v1/events/{eventId}/feedback 라우터로 POST 요청 (Next.js Proxy를 거쳐 백엔드로 전달)
      // 토큰 만료 시 자동으로 Refresh 토큰 갱신 및 재요청 로직이 apiClient 내부에서 실행됨.
      const response = await apiClient.post(`/api/v1/events/${eventId}/feedback`, data);
      
      if (!response.ok) {
        throw new Error("피드백 제출에 실패했습니다.");
      }

      return await response.json();
    } catch (error) {
      console.error("feedbackService error:", error);
      throw error;
    }
  },

  /**
   * 행사 정보를 조회합니다.
   * @param {string|number} eventId 행사 ID
   * @returns {Promise<Object>}
   */
  getEvent: async (eventId) => {
    try {
      const response = await apiClient.get(`/api/v1/events/${eventId}`);
      if (!response.ok) {
        throw new Error("행사 정보를 가져오는 데 실패했습니다.");
      }
      const result = await response.json();
      return result.data;
    } catch (error) {
      console.error("feedbackService.getEvent error:", error);
      throw error;
    }
  },
};
