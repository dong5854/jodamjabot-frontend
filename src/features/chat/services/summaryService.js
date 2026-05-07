/**
 * summaryService.js
 * 채팅창 Summary 기능 관련 API 호출을 담당하는 서비스 레이어.
 */

export const summaryService = {
  /**
   * 완료된(status: COMPLETED) 행사 목록을 조회합니다.
   * @returns {Promise<Array>} 완료된 행사 리스트
   */
  async fetchCompletedEvents() {
    const res = await fetch("/api/v1/events/completed-for-summary", {
      method: "GET",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
    });

    if (!res.ok) {
      throw new Error("완료된 행사 목록 조회 API 호출 실패");
    }

    const json = await res.json();
    return json.data || [];
  },

  /**
   * 선택한 행사에 대한 3가지 무드의 AI 코멘트를 조회/생성합니다.
   * @param {number} eventId 행사 ID
   * @returns {Promise<{
   *   polite_comment: string,
   *   cheerful_comment: string,
   *   funny_comment: string
   * }>}
   */
  async fetchEventSummary(eventId) {
    const res = await fetch(`/api/v1/events/${eventId}/summary`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
    });

    if (!res.ok) {
      throw new Error("행사 코멘트 조회/생성 API 호출 실패");
    }

    const json = await res.json();
    return json.data;
  }
};
