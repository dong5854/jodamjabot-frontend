export const chatService = {
    /**
     * Send a message to the AI and get a response
     * @param {string} message - The user's message
     * @returns {Promise<string>} The AI's response
     */
    async sendMessage(message) {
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
