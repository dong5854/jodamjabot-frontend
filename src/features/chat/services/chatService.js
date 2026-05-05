import { scheduleRequestService } from "./scheduleRequestService";
import { mockChatResponses } from "./mock/mockChatData";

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
            return mockChatResponses.dinner;
        }
        if (message.includes("간식") || message.includes("탕비실")) {
            return mockChatResponses.snack;
        }
        if (message.includes("사다리") || message.includes("랜덤")) {
            return mockChatResponses.ladder;
        }
        if (message.includes("안녕")) {
            return mockChatResponses.greeting;
        }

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
    }
};
