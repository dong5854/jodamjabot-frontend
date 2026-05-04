import { scheduleRequestService } from "./scheduleRequestService";

// Mock API delay simulator
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

export const chatService = {
    /**
     * Send a message to the AI and get a response
     * @param {string} message - The user's message
     * @returns {Promise<string>} The AI's response
     */
    async sendMessage(message) {
        // 1. 일정 요청 처리 여부 확인 (Parsing + API call)
        // 실제 운영 환경에서는 context에서 userId를 가져와야 함
        const mockUserId = 1;
        const scheduleResult = await scheduleRequestService.handleScheduleRequest(message, mockUserId);
        
        if (scheduleResult.handled) {
            return scheduleResult.response;
        }

        // 2. 일정 컨펌 요청 처리 여부 확인
        const confirmResult = await scheduleRequestService.handleConfirmRequest(message);
        if (confirmResult.handled) {
            return confirmResult.response;
        }

        // 실제 네트워크 요청처럼 1초 대기
        await delay(1000); 
        
        // 키워드 기반의 간단한 Mock 응답 로직
        if (message.includes("회식") || message.includes("장소")) {
            return "회식 장소로는 강남역 근처의 고기집이나 조용한 이자카야는 어떠신가요? 원하시는 분위기나 예산(예: 인당 3만원)이 있다면 더 자세히 추천해 드릴게요!";
        }
        if (message.includes("간식") || message.includes("탕비실")) {
            return "최근 트렌드인 무당 젤리나 견과류 믹스는 어떠세요? 팀원들이 출출할 때 가볍게 먹기 좋습니다. 구매처 링크를 원하시면 말씀해주세요.";
        }
        if (message.includes("사다리") || message.includes("랜덤")) {
            return "파트원들의 이름을 알려주시겠어요? 제가 겹치지 않게 공정한 사다리타기 결과를 텍스트로 만들어 드리겠습니다!";
        }
        if (message.includes("안녕")) {
            return "안녕하세요! 조직문화담당자님. 오늘 하루도 파이팅입니다. 어떤 고민이 있으신가요?";
        }

        try {
            const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
            const response = await fetch(`${apiUrl}/api/agent/invoke`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    input: { query: message }
                })
            });

            if (!response.ok) {
                throw new Error("서버에서 오류가 발생했습니다.");
            }

            const data = await response.json();
            // LangServe Agent response format: { output: { answer: "...", confidence: ... } }
            return data?.output?.answer || "결과를 받아오지 못했습니다.";
        } catch (error) {
            console.error("Agent Error:", error);
            return "AI에게 메시지를 전달하는 과정에서 오류가 발생했습니다.";
        }
    }
};
