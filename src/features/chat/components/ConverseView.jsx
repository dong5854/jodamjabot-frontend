"use client";

import { useRouter } from "next/navigation";
import { useChat } from "../hooks/useChat";
import { ChatInput } from "./ChatInput";
import { MessageList } from "./MessageList";

export function ConverseView({ initialQuery }) {
    const { messages, isLoading, isTransitioning, status, sendMessage } = useChat(initialQuery);
    const router = useRouter();

    const handleSend = (text) => {
        // 제비뽑기 키워드 감지 시 옵션 뷰로 전환
        if (text.includes("제비뽑기")) {
            router.push("/chat?mode=option&theme=lucky_draw");
            return;
        }
        
        // 사다리타기 키워드 감지 시 옵션 뷰로 전환
        if (text.includes("사다리타기")) {
            router.push("/chat?mode=option&theme=random");
            return;
        }

        sendMessage(text);
    };

    const isInputDisabled = isLoading || isTransitioning;

    return (
        <div className="flex flex-col h-full bg-white relative">
            {/* 메시지 리스트 영역 */}
            <MessageList messages={messages} isLoading={isLoading} />

            {/* 상태 전이 로딩 레이어 (CREATED -> VOTE_SUGGESTING) */}
            {isTransitioning && (
                <div className="absolute bottom-24 left-0 right-0 flex justify-center animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <div className="bg-brand-green/10 backdrop-blur-sm border border-brand-green/20 px-6 py-3 rounded-full flex items-center gap-3 shadow-sm">
                        <div className="flex gap-1">
                            <span className="w-2 h-2 bg-brand-green rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                            <span className="w-2 h-2 bg-brand-green rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                            <span className="w-2 h-2 bg-brand-green rounded-full animate-bounce"></span>
                        </div>
                        <span className="text-sm font-medium text-brand-green">
                            도란봇이 최적의 후보지를 고르고 있습니다...
                        </span>
                    </div>
                </div>
            )}

            {/* 하단 입력창 영역 */}
            <div className="p-4 sm:p-6 bg-white border-t border-gray-100">
                <div className="max-w-3xl mx-auto">
                    <ChatInput 
                        placeholder={isTransitioning ? "후보지를 찾고 있습니다..." : "조담이에게 메시지 보내기..."} 
                        onEnter={handleSend}
                        disabled={isInputDisabled}
                        className={isInputDisabled ? "opacity-60 cursor-not-allowed" : ""}
                    />
                </div>
            </div>
        </div>
    );
}
