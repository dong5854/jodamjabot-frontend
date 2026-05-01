import { eventService } from "@/services/api/eventService";

// 메모리에 현재 진행 중인 이벤트 ID 저장 (실제 환경에서는 DB나 Context 활용)
let currentEventId = null;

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
      // 프론트엔드 상태 관리를 위해 event_id 임시 저장
      currentEventId = result.data?.id || 'mock-event-123';
      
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
   * 사용자 메시지가 행사 컨펌인지 확인하고 투표를 생성합니다.
   * 
   * @param {string} message - 사용자 입력 메시지
   * @returns {Promise<{handled: boolean, response?: string}>}
   */
  async handleConfirmRequest(message) {
    const confirmKeywords = ['확인', '승인', '진행', '좋아', '네', '어'];
    const isConfirm = confirmKeywords.some(kw => message.includes(kw));

    // 컨펌 의도가 있고 생성 대기 중인 이벤트가 있는 경우
    if (isConfirm && currentEventId) {
      const result = await eventService.confirmEvent(currentEventId);
      currentEventId = null; // 초기화

      if (result.status === "success" && result.data?.event_link) {
        return {
          handled: true,
          response: {
            text: `승인이 완료되었습니다! 투표가 자동 생성되었습니다.\n\n[투표 페이지로 이동하기](${result.data.event_link})`,
            redirectUrl: result.data.event_link
          }
        };
      } else {
        return {
          handled: true,
          response: {
            text: `승인 처리 중 문제가 발생했습니다. (${result.message})`
          }
        };
      }
    }

    return { handled: false };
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
