export const chatService = {
    /**
     * Send a message to the AI and get a response
     * @param {string} message - The user's message
     * @param {string|null} threadId - Conversation session identifier
     * @param {number|null} eventId - Specific event identifier for persistent state
     * @returns {Promise<Object>} The AI's response including status and message
     */
    async sendMessage(message, threadId = null, eventId = null) {
        // 1. 실제 API 호출
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
        const response = await fetch(`${apiUrl}/api/v1/chat`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${localStorage.getItem("accessToken")}`,
                ...(threadId ? { "X-Thread-Id": threadId } : {})
            },
            body: JSON.stringify({
                query: message,
                thread_id: threadId,
                event_id: eventId ? parseInt(eventId) : null
            })
        });

        if (!response.ok) {
            throw new Error("서버에서 오류가 발생했습니다.");
        }

        const data = await response.json();
        
        // 백엔드에서 반환하는 JSON 응답 처리 (is_ready, bot_message, status_code 등)
        // 만약 response_text가 JSON 문자열로 온다면 파싱 처리
        let result = data;
        if (typeof data.response_text === "string" && data.response_text.startsWith("{")) {
            try {
                const parsed = JSON.parse(data.response_text);
                result = { ...data, ...parsed };
            } catch (e) {
                console.error("Failed to parse response_text", e);
            }
        }

        return {
            bot_message: result.bot_message || result.response_text || result.answer || "결과를 받아오지 못했습니다.",
            status_code: result.status_code || result.intent || "CREATED",
            is_ready: result.is_ready,
            extracted_data: result.extracted_data,
            thread_id: result.thread_id || threadId,
            event_id: result.event_id || eventId
        };
    }
};
