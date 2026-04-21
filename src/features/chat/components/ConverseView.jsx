"use client";

import { useChat } from "../hooks/useChat";
import { ChatInput } from "./ChatInput";
import { MessageList } from "./MessageList";

export function ConverseView({ initialQuery }) {
    const { messages, isLoading, sendMessage } = useChat(initialQuery);

    return (
        <div className="flex flex-col h-full bg-white">
            {/* 메시지 리스트 영역 */}
            <MessageList messages={messages} isLoading={isLoading} />

            {/* 하단 입력창 영역 */}
            <div className="p-4 sm:p-6 bg-white border-t border-gray-100">
                <div className="max-w-3xl mx-auto">
                    <ChatInput 
                        placeholder="조담이에게 메시지 보내기..." 
                        onEnter={sendMessage}
                        disabled={isLoading}
                        className={isLoading ? "opacity-60 cursor-not-allowed" : ""}
                    />
                </div>
            </div>
        </div>
    );
}
