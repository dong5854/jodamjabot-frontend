import { useState, useCallback, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { chatService } from "../services/chatService";

export function useChat(initialQuery) {
    const [messages, setMessages] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isTransitioning, setIsTransitioning] = useState(false);
    const [status, setStatus] = useState("CREATED");
    const [threadId, setThreadId] = useState(null);
    const [eventId, setEventId] = useState(null);
    const [isInitialized, setIsInitialized] = useState(false);
    
    const hasInitialized = useRef(false);
    const router = useRouter();

    // 세션 식별자(thread_id) 초기화
    useEffect(() => {
        if (typeof window === "undefined") return;
        
        let currentThreadId = localStorage.getItem("chat_thread_id");
        if (!currentThreadId) {
            currentThreadId = `t-${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;
            localStorage.setItem("chat_thread_id", currentThreadId);
        }
        setThreadId(currentThreadId);
    }, []);

    const sendMessage = useCallback(async (text) => {
        if (!text.trim() || isLoading || isTransitioning) return;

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
            // 3. 서비스 레이어를 통해 백엔드(Mock API) 호출 (세션 식별자 포함)
            const result = await chatService.sendMessage(text, threadId, eventId);
            
            const responseText = result.bot_message || result.response_text || "결과를 받아오지 못했습니다.";
            const nextStatus = result.status_code || "CREATED";
            
            // 세션 정보 업데이트
            if (result.thread_id) setThreadId(result.thread_id);
            if (result.event_id) setEventId(result.event_id);

            // 4. AI 응답 추가
            setMessages((prev) => [...prev, { 
                role: "assistant", 
                content: responseText,
                metadata: {
                    event_id: result.event_id
                }
            }]);
            setStatus(nextStatus);

            // 5. 상태 전이 로직 (CREATED -> VOTE_SUGGESTING)
            if (nextStatus === "VOTE_SUGGESTING") {
                setIsTransitioning(true);
                
                // 1.5초 후 투표 페이지로 전환
                setTimeout(() => {
                    router.push("/chat?mode=option&theme=restaurant");
                }, 1500);
            }
            
            // 6. 리다이렉트 지시가 있다면 이동 (Legacy logic)
            if (result.redirectUrl && nextStatus !== "VOTE_SUGGESTING") {
                if (!result.redirectUrl.includes('/vote/')) {
                    setTimeout(() => {
                        router.push(result.redirectUrl);
                    }, 1500);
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
    }, [isLoading, isTransitioning, router, threadId, eventId]);

    // 초기 파라미터(initialQuery)가 있을 경우 처음 마운트 시 1회 자동 전송
    useEffect(() => {
        if (hasInitialized.current || isInitialized) return;

        if (initialQuery) {
            hasInitialized.current = true;
            sendMessage(initialQuery);
            
            // URL에서 q 파라미터 제거하여 새로고침 시 중복 전송 방지
            if (typeof window !== "undefined") {
                const url = new URL(window.location.href);
                if (url.searchParams.has("q")) {
                    url.searchParams.delete("q");
                    router.replace(url.pathname + url.search);
                }
            }
            setIsInitialized(true);
        } else {
            // 쿼리가 없다면 초기 인사말 세팅
            hasInitialized.current = true;
            setMessages([
                { role: "assistant", content: "안녕하세요! 조직문화담당자님, 무엇을 도와드릴까요? 기획 중이신 행사나 고민이 있다면 편하게 말씀해주세요." }
            ]);
            setIsInitialized(true);
        }
    }, [initialQuery, sendMessage, router, isInitialized]);

    return {
        messages,
        isLoading,
        isTransitioning,
        status,
        sendMessage
    };
}
