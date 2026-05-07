import { useState, useCallback, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { chatService } from "../services/chatService";

export function useChat(initialQuery) {
    const [messages, setMessages] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const hasInitialized = useRef(false);
    const router = useRouter();

    const sendMessage = useCallback(async (text) => {
        if (!text.trim() || isLoading) return;

        // 1. 선제적 인증 체크 (Auth Guard)
        const token = localStorage.getItem("accessToken");
        if (!token) {
            alert("세션이 만료되었습니다. 다시 로그인해주세요.");
            router.push(`/login?redirect=${encodeURIComponent(window.location.pathname)}`);
            return;
        }

        // 2. 사용자 메시지 즉시 추가
        setMessages((prev) => [...prev, { role: "user", content: text }]);
        setIsLoading(true);

        try {
            // 3. 서비스 레이어를 통해 백엔드(Mock API) 호출
            const result = await chatService.sendMessage(text);
            
            const responseText = typeof result === "string" ? result : result.text;
            
            // 4. AI 응답 추가
            setMessages((prev) => [...prev, { role: "assistant", content: responseText }]);

            // 5. 리다이렉트 지시가 있다면 이동
            if (result.redirectUrl) {
                // 회식 투표 시나리오(/vote/ 패턴)의 경우 자동 이동(리다이렉트) 중단
                if (!result.redirectUrl.includes('/vote/')) {
                    setTimeout(() => {
                        router.push(result.redirectUrl);
                    }, 1500); // 사용자가 메시지를 읽을 수 있도록 약간의 딜레이 부여
                }
            }
        } catch (error) {
            console.error("Failed to send message:", error);
            
            if (error.message === 'AUTH_REQUIRED') {
                alert("세션이 만료되었습니다. 다시 로그인해주세요.");
                router.push(`/login?redirect=${encodeURIComponent(window.location.pathname)}`);
            } else {
                setMessages((prev) => [...prev, { role: "assistant", content: "죄송합니다. 네트워크 통신 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요." }]);
            }
        } finally {
            setIsLoading(false);
        }
    }, [isLoading, router]);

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
