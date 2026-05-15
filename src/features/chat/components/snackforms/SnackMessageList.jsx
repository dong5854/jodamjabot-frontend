import { BotAvatar } from "../BotAvatar";
import { UserBubble } from "../UserBubble";
import { SnackDiscoverResult } from "./SnackDiscoverResult";
import { SnackAllList } from "./SnackAllList";

/**
 * 간식(option) 테마 전용 메시지 리스트
 * @param {Object} props
 * @param {Array} props.messages
 * @param {boolean} [props.isLoading]
 * @param {(messageIndex: number, snackId: number, isBookmarked: boolean) => void} [props.onToggleBookmark]
 */
export function SnackMessageList({
    messages,
    isLoading,
    onToggleBookmark,
}) {
    return (
        <div className="flex-grow overflow-y-auto min-h-0">
            <div className="flex flex-col pb-6">
                {messages.map((msg, idx) => (
                    <div
                        key={idx}
                        className={`w-full ${
                            msg.role === "assistant"
                                ? "bg-green-50/40 py-6 border-y border-green-50/50"
                                : "py-6"
                        }`}
                    >
                        <div className="max-w-3xl mx-auto px-4 sm:px-6 flex gap-4 w-full">
                            {msg.role === "assistant" ? (
                                <BotAvatar />
                            ) : (
                                <div className="w-8 flex-shrink-0 hidden sm:block" />
                            )}
                            <div
                                className={`flex-grow flex ${
                                    msg.role === "user" ? "justify-end" : "justify-start"
                                }`}
                            >
                                {msg.role === "assistant" ? (
                                    <div className="text-gray-800 text-[15px] md:text-base leading-relaxed pt-1.5 w-full max-w-none">
                                        {msg.variant === "snack_discover" && (
                                            <SnackDiscoverResult
                                                items={msg.items}
                                                title={msg.title}
                                                subtitle={msg.subtitle}
                                                onToggleBookmark={(snackId, isBookmarked) =>
                                                    onToggleBookmark?.(idx, snackId, isBookmarked)
                                                }
                                            />
                                        )}
                                        {msg.variant === "snack_all_list" && (
                                            <SnackAllList
                                                items={msg.items}
                                                disabled={isLoading}
                                            />
                                        )}
                                        {!msg.variant && (
                                            <p className="text-gray-800 leading-relaxed whitespace-pre-wrap">
                                                {msg.content}
                                            </p>
                                        )}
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

                {isLoading && (
                    <div className="w-full bg-green-50/40 py-6 border-y border-green-50/50">
                        <div className="max-w-3xl mx-auto px-4 sm:px-6 flex gap-4 w-full">
                            <BotAvatar />
                            <div className="flex items-center gap-1.5 pt-3">
                                <div className="w-2 h-2 bg-brand-green rounded-full animate-bounce" />
                                <div
                                    className="w-2 h-2 bg-brand-green rounded-full animate-bounce"
                                    style={{ animationDelay: "0.15s" }}
                                />
                                <div
                                    className="w-2 h-2 bg-brand-yellow rounded-full animate-bounce"
                                    style={{ animationDelay: "0.3s" }}
                                />
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
