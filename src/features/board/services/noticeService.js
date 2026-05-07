/**
 * noticeService.js
 * 공지사항 생성 관련 API 호출을 담당하는 서비스 레이어.
 */
import { getMockNoticeContents } from "./mock/mockNoticeData";

export const noticeService = {
  /**
   * 확정된 행사 정보를 기반으로 3가지 페르소나의 공지사항을 생성합니다.
   * @param {{
   *   event_id: string,
   *   confirmed_date: string,
   *   participant_count: number,
   *   location: string,
   *   category: string
   * }} payload 
   * @returns {Promise<{
   *   polite_content: string,
   *   cheerful_content: string,
   *   funny_content: string
   * }>}
   */
  async generateNotices(payload) {
    try {
      const res = await fetch("/api/v1/summary/generate-notices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        credentials: "include", // 쿠키(토큰) 포함
      });

      if (!res.ok) {
        throw new Error("공지사항 생성 API 호출 실패");
      }

      const json = await res.json();
      // 백엔드 응답 구조가 { data: { ... } } 라고 가정
      return json.data || json;
    } catch (err) {
      console.warn("API 호출 실패, Mock 데이터를 반환합니다.", err);
      // 백엔드 연결 전이거나 실패했을 때 보여줄 더미 데이터
      return new Promise((resolve) => {
        setTimeout(() => {
          resolve(getMockNoticeContents(payload));
        }, 1500); // 1.5초 로딩 시뮬레이션
      });
    }
  }
};
