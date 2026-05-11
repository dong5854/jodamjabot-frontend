import { apiClient } from "@/lib/apiClient";

/**
 * 일정 생성 관련 API 서비스
 */
export const scheduleApiService = {
  /**
   * 후보 일정 추출
   * POST /api/v1/calendar/extract-candidates
   * 
   * @param {Object} data
   * @param {number} data.target_year
   * @param {number} data.target_month
   * @param {string[]} data.preferred_weekdays
   * @param {string[]} data.meal_types
   * @param {number} eventId - 옵션: 워크플로우 연동을 위한 이벤트 ID
   */
  async extractCandidates(data, eventId) {
    const url = "/calendar/extract-candidates";
    
    // 요일 이름 매핑 (숫자가 들어올 경우 대비)
    const weekdayMap = {
      0: "일요일", 1: "월요일", 2: "화요일", 3: "수요일", 4: "목요일", 5: "금요일", 6: "토요일"
    };

    const preferred_weekday_names = data.preferred_weekdays.map(val => {
      if (typeof val === 'number') return weekdayMap[val] || String(val);
      return val;
    });

    const payload = {
      event_id: eventId ? Number(eventId) : null,
      target_year: Number(data.target_year),
      target_month: Number(data.target_month),
      preferred_weekday_names: preferred_weekday_names,
      meal_types: data.meal_types
    };

    try {
      console.log("!!! [FRONTEND REQUEST]:", url, payload);
      const res = await apiClient.post(url, payload);
      const json = await res.json();
      return json;
    } catch (error) {
      console.error("!!! [NETWORK ERROR DETAILS]:", error);
      throw error;
    }
  },

  /**
   * 일정 투표 생성
   * POST /api/v1/votes/schedule
   * 
   * @param {Object} data
   * @param {string} data.title - 투표 제목
   * @param {string[]} data.candidate_dates - 후보 날짜 목록
   * @param {string} data.meal_type - 식사 타입
   * @param {string} data.vote_type - 투표 타입 (SCHEDULE)
   * @param {number} data.event_id - 연결된 행사 ID
   * @param {number} data.creator_id - 생성자 ID
   */
  async createScheduleVote(data) {
    const url = "/votes/schedule";
    try {
      console.log("!!! [FRONTEND REQUEST]:", url, data);
      const res = await apiClient.post(url, data);
      const json = await res.json();
      // 백엔드 응답이 BaseResponse { status, message, data } 형식이면 data를 반환, 아니면 전체 반환
      return json.data || json;
    } catch (error) {
      console.error("!!! [NETWORK ERROR DETAILS]:", error);
      throw error;
    }
  },

  /**
   * 초기 행사 생성 (Stage 1)
   * POST /api/v1/events/initial
   * 
   * @param {Object} data
   * @param {number} data.user_id
   * @param {number} data.target_month
   * @param {string} data.meal_type (LUNCH/DINNER)
   */
  async initEvent(data) {
    const url = "/events/initial";
    const payload = {
      user_id: data.user_id,
      event_id: data.event_id || null,
      target_month: data.target_month,
      meal_type: data.meal_type.toUpperCase() === "저녁" ? "DINNER" : "LUNCH",
      context: data.context || {},
      thread_id: data.thread_id || null
    };

    try {
      console.log("!!! [FRONTEND REQUEST]:", url, payload);
      const res = await apiClient.post(url, payload);
      const json = await res.json();
      return json.data || json;
    } catch (error) {
      console.error("!!! [NETWORK ERROR DETAILS]:", error);
      throw error;
    }
  },

  /**
   * 행사 확정 및 투표 생성 (Stage 3a)
   * POST /api/v1/events/{event_id}/confirm
   * 
   * @param {number} eventId
   */
  async confirmEvent(eventId) {
    if (!eventId) throw new Error("eventId is required for confirmation.");
    const url = `/events/${eventId}/confirm`;
    try {
      console.log("!!! [FRONTEND REQUEST]:", url);
      const res = await apiClient.post(url, {});
      const json = await res.json();
      return json.data || json;
    } catch (error) {
      console.error("!!! [NETWORK ERROR DETAILS]:", error);
      throw error;
    }
  },

  /**
   * 행사 정보 조회
   * GET /api/v1/events/{event_id}
   */
  async getEvent(eventId) {
    if (!eventId) throw new Error("eventId is required.");
    const url = `/events/${eventId}`;
    try {
      console.log("!!! [FRONTEND REQUEST]:", url);
      const res = await apiClient.get(url);
      const json = await res.json();
      return json.data || json;
    } catch (error) {
      console.error("!!! [NETWORK ERROR DETAILS]:", error);
      throw error;
    }
  }
};
