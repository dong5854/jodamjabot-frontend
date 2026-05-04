import { apiClient } from "@/lib/apiClient";

/**
 * 투표 관련 API 통신을 담당하는 서비스
 */
export const voteService = {
  /**
   * 투표 상세 정보 조회
   * @param {string|number} voteId - 투표 고유 ID
   * @returns {Promise<BaseResponse<VoteResponse>>}
   */
  async getVote(voteId) {
    try {
      const response = await apiClient.get(`/api/v1/votes/${voteId}`);
      if (!response.ok) throw new Error("네트워크 응답이 올바르지 않습니다.");
      return await response.json();
    } catch (error) {
      console.error("[voteService] getVote error:", error);
      throw error;
    }
  },

  /**
   * 투표 제출 (기존 submit_vote 엔드포인트 활용)
   * @param {string|number} voteId - 투표 고유 ID
   * @param {number} optionId - 선택한 항목 ID
   * @param {string|number} userId - 사용자 식별자
   * @returns {Promise<BaseResponse<object>>}
   */
  async submitVote(voteId, optionId, userId) {
    // 1. 요청 URL 구성 및 로깅
    const endpoint = `/api/v1/votes/${voteId}/submit`;
    console.log(`[voteService] Attempting POST to: ${endpoint}`, { optionId, userId });

    try {
      const response = await apiClient.post(endpoint, {
        option_id: optionId,
        user_id: userId,
        category: "schedule"
      });

      if (!response.ok) {
        // 백엔드 에러 응답 파싱 (BaseResponse 구조)
        const errorBody = await response.json().catch(() => ({}));
        const error = new Error(errorBody.message || "서버 응답 오류");
        error.status = response.status;
        error.details = errorBody;
        throw error;
      }

      return await response.json();
    } catch (error) {
      // Failed to fetch 등의 네트워크 에러와 HTTP 에러를 상세히 기록
      console.error(`[voteService] submitVote critical error: ${error.message}`);
      console.dir(error); 
      throw error;
    }
  }
};
