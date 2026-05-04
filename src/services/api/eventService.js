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

  /**
   * 행사 컨펌 및 투표 자동 생성 (상태를 DATE_VOTING으로 변경)
   * 백엔드 API가 미구현된 상태를 고려하여 프론트엔드에서 호출 구조만 구현하고 실패 시 Mock 데이터를 반환합니다.
   * 
   * @param {string|number} eventId - 컨펌할 행사 ID
   * @returns {Promise<Object>} BaseResponse 형태의 응답 (event_link 포함)
   */
  async confirmEvent(eventId) {
    try {
      const response = await apiClient.post(`/api/v1/events/${eventId}/confirm`);
      
      if (!response.ok) {
        throw new Error("API not implemented or failed");
      }

      return await response.json();
    } catch (error) {
      console.warn("Backend API /confirm might not be ready. Returning mock response. Error:", error);
      // TODO: 백엔드 API 완비 후 실제 연동으로 교체
      return {
        status: "success",
        data: {
          event_id: eventId,
          status_code: "DATE_VOTING",
          event_link: `/vote/${eventId}`,
        },
        message: "행사 컨펌 및 투표가 자동 생성되었습니다. (Mock)",
      };
    }
  },
};
