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
   */
  async extractCandidates(data) {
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
  }
};
