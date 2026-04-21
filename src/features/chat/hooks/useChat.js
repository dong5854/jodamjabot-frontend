import { useState, useCallback, useRef, useEffect } from "react";
import { chatService } from "../services/chatService";

export function useChat(initialQuery) {
    const [messages, setMessages] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const hasInitialized = useRef(false);

    const sendMessage = useCallback(async (text) => {
        if (!text.trim() || isLoading) return;

        // 1. 사용자 메시지 즉시 추가
        setMessages((prev) => [...prev, { role: "user", content: text }]);
        setIsLoading(true);

        try {
            // 2. 서비스 레이어를 통해 백엔드(Mock API) 호출
            const responseText = await chatService.sendMessage(text);
            
            // 3. AI 응답 추가
            setMessages((prev) => [...prev, { role: "assistant", content: responseText }]);
        } catch (error) {
            console.error("Failed to send message:", error);
            setMessages((prev) => [...prev, { role: "assistant", content: "죄송합니다. 네트워크 통신 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요." }]);
        } finally {
            setIsLoading(false);
        }
    }, [isLoading]);

    // 초기 파라미터(initialQuery)가 있을 경우 처음 마운트 시 1회 자동 전송
    useEffect(() => {
        if (hasInitialized.current) return;

        if (initialQuery) {
            hasInitialized.current = true;
            sendMessage(initialQuery);
        } else {
            // 쿼리가 없다면 초기 인사말 세팅
            hasInitialized.current = true;
            setMessages([
                { role: "assistant", content: "안녕하세요! 조직문화담당자님, 무엇을 도와드릴까요? 기획 중이신 행사나 고민이 있다면 편하게 말씀해주세요." }
            ]);
        }
    }, [initialQuery, sendMessage]);

    return {
        messages,
        isLoading,
        sendMessage
    };
}
