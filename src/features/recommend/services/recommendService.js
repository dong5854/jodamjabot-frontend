import { apiClient } from "@/lib/apiClient";

export const recommendService = {
  /**
   * 1단계: 이벤트 목록 조회 (가정된 엔드포인트)
   * 백엔드 API 명세에 따라 `/api/v1/events` 등을 호출합니다.
   */
  getEvents: async (userId) => {
    const res = await apiClient.get(`/api/v1/events/confirmed?user_id=${userId}`);
    return res.json();
  },
  
  /**
   * 3단계-1: 날씨 조회
   */
  getWeather: async (date, eventId) => {
    const rawId = String(eventId).replace(/^(vote_|task_|notice_|event_)/, "");
    const res = await apiClient.get(`/api/v1/weather?date=${date}&event_id=${rawId}`);
    return res.json();
  },
  
  /**
   * 3단계-2: 메뉴 추천
   * POST /api/v1/recommend/dinner?event_id={event_id}
   */
  getRecommendation: async (eventId, payload) => {
    const rawId = String(eventId).replace(/^(vote_|task_|notice_|event_)/, "");
    // 백엔드는 POST 요청 및 Request Body를 요구하므로 payload와 함께 전송합니다.
    const res = await apiClient.post(
      `/api/v1/recommend/dinner?event_id=${rawId}`,
      payload
    );
    return res.json();
  },

  /**
   * 메뉴 최종 선택
   * POST /api/v1/select-menu?event_id={event_id}&selected_menu={menu}
   */
  selectMenu: async (eventId, menu) => {
    const rawId = String(eventId).replace(/^(vote_|task_|notice_|event_)/, "");
    const res = await apiClient.post(
      `/api/v1/select-menu?event_id=${rawId}&selected_menu=${encodeURIComponent(menu)}`,
      {}
    );
    return res.json();
  }
};
