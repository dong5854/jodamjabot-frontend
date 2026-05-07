"use client";

import { useRouter } from "next/navigation";
import { useChat } from "../hooks/useChat";
import { ChatInput } from "./ChatInput";
import { MessageList } from "./MessageList";

export function ConverseView({ initialQuery }) {
    const { messages, isLoading, sendMessage } = useChat(initialQuery);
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

    return (
        <div className="flex flex-col h-full bg-white">
            {/* 메시지 리스트 영역 */}
            <MessageList messages={messages} isLoading={isLoading} />

            {/* 하단 입력창 영역 */}
            <div className="p-4 sm:p-6 bg-white border-t border-gray-100">
                <div className="max-w-3xl mx-auto">
                    <ChatInput 
                        placeholder="조담이에게 메시지 보내기..." 
                        onEnter={handleSend}
                        disabled={isLoading}
                        className={isLoading ? "opacity-60 cursor-not-allowed" : ""}
                    />
                </div>
            </div>
        </div>
    );
}
