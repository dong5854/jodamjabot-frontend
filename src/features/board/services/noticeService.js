/**
 * noticeService.js
 * 공지사항 생성 관련 API 호출을 담당하는 서비스 레이어.
 */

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
          resolve({
            polite_content: `안녕하세요, 팀원 여러분.\n이번 [${payload.category || "회식"}] 일정은 ${new Date(payload.confirmed_date).toLocaleString()}에 '${payload.location || "미정"}'에서 진행될 예정입니다.\n참석 인원은 총 ${payload.participant_count || 0}명입니다. 바쁘시겠지만 참석 부탁드립니다. 감사합니다.`,
            cheerful_content: `짜잔! 🎉 다들 기다리셨죠?\n우리 팀 [${payload.category || "회식"}] 날짜가 드디어 정해졌어요! 🥳\n일시: ${new Date(payload.confirmed_date).toLocaleString()}\n장소: ${payload.location || "미정"} (두근두근)\n총 ${payload.participant_count || 0}명이 함께합니다! 신나게 놀아봐요! ✨`,
            funny_content: `⚠️ [긴급] 회식 경보 발령 ⚠️\n다들 도망치지 마세요! [${payload.category || "회식"}]이(가) 확정되었습니다.\n언제? ${new Date(payload.confirmed_date).toLocaleString()}!\n어디서? '${payload.location || "미정"}'에서!\n참석자 ${payload.participant_count || 0}명 전원 집합! 안 오면 삐집니다. 😑`
          });
        }, 1500); // 1.5초 로딩 시뮬레이션
      });
    }
  }
};
