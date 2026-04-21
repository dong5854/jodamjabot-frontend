import { BotAvatar } from "./BotAvatar";
import { UserBubble } from "./UserBubble";

/**
 * 대화 내역(메시지 리스트)과 로딩 인디케이터를 렌더링하는 공통 컴포넌트
 * @param {Object} props
 * @param {Array<{role: string, content: string}>} props.messages - 메시지 객체 배열
 * @param {boolean} [props.isLoading] - 봇 응답 대기 중 여부
 * @returns {JSX.Element}
 */
export function MessageList({ messages, isLoading }) {
    return (
        <div className="flex-grow overflow-y-auto">
            <div className="flex flex-col pb-6">
                {messages.map((msg, idx) => (
                    <div 
                        key={idx} 
                        className={`w-full ${msg.role === "assistant" ? "bg-green-50/40 py-6 border-y border-green-50/50" : "py-6"}`}
                    >
                        <div className="max-w-3xl mx-auto px-4 sm:px-6 flex gap-4 w-full">
                            {msg.role === "assistant" ? (
                                <BotAvatar />
                            ) : (
                                <div className="w-8 flex-shrink-0 hidden sm:block"></div>
                            )}
                            <div className={`flex-grow flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                                {msg.role === "assistant" ? (
                                    <div className="text-gray-800 text-[15px] md:text-base leading-relaxed pt-1.5 whitespace-pre-wrap">
                                        {msg.content}
                                    </div>
                                ) : (
                                    <UserBubble className="max-w-[85%] whitespace-pre-wrap">
                                        {msg.content}
                                    </UserBubble>
                                )}
                            </div>
                        </div>
                    </div>
                ))}

                {/* 로딩 표시 (타이핑 인디케이터) */}
                {isLoading && (
                    <div className="w-full bg-green-50/40 py-6 border-y border-green-50/50">
                        <div className="max-w-3xl mx-auto px-4 sm:px-6 flex gap-4 w-full">
                            <BotAvatar />
                            <div className="flex items-center gap-1.5 pt-3">
                                <div className="w-2 h-2 bg-brand-green rounded-full animate-bounce"></div>
                                <div className="w-2 h-2 bg-brand-green rounded-full animate-bounce" style={{ animationDelay: "0.15s" }}></div>
                                <div className="w-2 h-2 bg-brand-yellow rounded-full animate-bounce" style={{ animationDelay: "0.3s" }}></div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
