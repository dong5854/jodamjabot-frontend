import { eventService } from "@/services/api/eventService";

/**
 * 회식/점심 일정 요청 처리 서비스
 */
export const scheduleRequestService = {
  /**
   * 사용자 메시지를 분석하여 일정 생성 요청을 수행합니다.
   * 
   * @param {string} message - 사용자 입력 메시지
   * @param {number} userId - 현재 사용자 ID
   * @returns {Promise<{handled: boolean, response?: string}>}
   */
  async handleScheduleRequest(message, userId) {
    const parsed = this.parseMessage(message);
    
    if (!parsed) {
      return { handled: false };
    }

    const { month, mealType } = parsed;
    
    // API 호출
    const result = await eventService.createInitialEvent({
      userId,
      targetMonth: month,
      mealType,
    });

    if (result.status === "success") {
      const mealTypeText = mealType === 'LUNCH' ? '점심' : '회식';
      // 백엔드에서 생성한 이벤트 명칭이 있다면 활용, 없으면 기본 명칭 사용
      const eventName = result.data?.event_name || `${month}월 정기 ${mealTypeText}`;
      
      return {
        handled: true,
        response: `${eventName} 일정을 생성했습니다. 조담자님께 확인을 요청할까요?`,
      };
    } else {
      return {
        handled: true,
        response: `죄송합니다. ${month}월 ${mealType === 'LUNCH' ? '점심' : '회식'} 요청 중 오류가 발생했습니다. (사유: ${result.message})`,
      };
    }
  },

  /**
   * 메시지에서 월 정보와 식사 타입을 추출합니다.
   * 예: "5월 회식 일정 잡아줘" -> { month: 5, mealType: 'DINNER' }
   * 
   * @param {string} message 
   * @returns {{month: number, mealType: 'LUNCH' | 'DINNER'} | null}
   */
  parseMessage(message) {
    // 1. 월 정보 추출 (1~12월)
    const monthMatch = message.match(/(\d{1,2})\s*월/);
    if (!monthMatch) return null;

    const month = parseInt(monthMatch[1], 10);
    if (month < 1 || month > 12) return null;

    // 2. 식사 타입 추출 (기본값 DINNER)
    let mealType = 'DINNER';
    if (message.includes('점심') || message.includes('런치')) {
      mealType = 'LUNCH';
    } else if (message.includes('회식') || message.includes('저녁') || message.includes('디너')) {
      mealType = 'DINNER';
    }

    // "회식"이나 "점심" 등의 키워드가 없더라도 "N월 일정 잡아줘" 같은 경우를 위해 
    // 일정 관리 의도가 명확한지 확인 (예: "잡아줘", "예약", "일정")
    const intentKeywords = ['잡아줘', '예약', '일정', '만들어', '생성'];
    const hasIntent = intentKeywords.some(kw => message.includes(kw));

    if (!hasIntent) return null;

    return { month, mealType };
  }
};
