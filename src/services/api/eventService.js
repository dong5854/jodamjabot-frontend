import { apiClient } from "@/lib/apiClient";

/**
 * 행사 관련 API 서비스
 */
export const eventService = {
  /**
   * 초기 행사(회식/점심 등) 생성 요청
   * 
   * @param {Object} params
   * @param {number} params.userId - 생성자 ID
   * @param {number} params.targetMonth - 예정 월 (1-12)
   * @param {'LUNCH' | 'DINNER'} params.mealType - 식사 타입
   * @returns {Promise<Object>} BaseResponse 형태의 응답
   */
  async createInitialEvent({ userId, targetMonth, mealType }) {
    try {
      // 백엔드 구현 사양(EventInitialCreate)에 맞춰 파라미터 전달
      const response = await apiClient.post("/api/v1/events/initial", {
        user_id: userId,
        target_month: targetMonth,
        meal_type: mealType,
      });
      
      if (!response.ok) {
        const contentType = response.headers.get("content-type");
        if (contentType && contentType.includes("application/json")) {
          const errorData = await response.json();
          throw new Error(errorData.detail || "행사 생성에 실패했습니다.");
        } else {
          const text = await response.text();
          console.error("Non-JSON error response:", text);
          throw new Error(`서버 오류가 발생했습니다. (Status: ${response.status})`);
        }
      }

      return await response.json();
    } catch (error) {
      console.error("Failed to create initial event:", error);
      return {
        status: "error",
        message: error.message || "서버 통신 중 오류가 발생했습니다.",
      };
    }
  },
};
