import { BotAvatar } from "./BotAvatar";
import { UserBubble } from "./UserBubble";
import ReactMarkdown from "react-markdown";
import Link from "next/link";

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
                                    <div className="text-gray-800 text-[15px] md:text-base leading-relaxed pt-1.5 prose prose-slate max-w-none">
                                        <ReactMarkdown
                                            components={{
                                                a: ({ node, ...props }) => {
                                                    // '/vote/{id}' 형태의 경로를 '/events/{id}/vote'로 변환 (404 방지)
                                                    let finalHref = props.href;
                                                    const voteMatch = props.href.match(/\/vote\/(\d+)/);
                                                    if (voteMatch) {
                                                        finalHref = `/events/${voteMatch[1]}/vote`;
                                                    }

                                                    return (
                                                        <Link 
                                                            href={finalHref} 
                                                            className="inline-flex items-center px-4 py-2 mt-2 bg-brand-green text-white rounded-lg hover:bg-brand-green/90 transition-all shadow-sm font-medium no-underline"
                                                        >
                                                            {props.children}
                                                            <svg className="w-4 h-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                                                            </svg>
                                                        </Link>
                                                    );
                                                },
                                                p: ({ children }) => <p className="mb-2 last:mb-0">{children}</p>
                                            }}
                                        >
                                            {msg.content}
                                        </ReactMarkdown>
                                        
                                        {/* 메타데이터에 event_id가 있는 경우 투표 버튼 명시적 노출 (404 방지 규격 적용) */}
                                        {msg.metadata?.event_id && (
                                            <div className="mt-4 flex flex-wrap gap-2">
                                                <Link 
                                                    href={`/events/${msg.metadata.event_id}/vote`}
                                                    className="inline-flex items-center px-6 py-3 bg-gradient-to-br from-indigo-600 via-indigo-500 to-violet-600 text-white rounded-2xl hover:shadow-2xl hover:shadow-indigo-200/50 hover:-translate-y-0.5 transition-all duration-300 shadow-xl shadow-indigo-100/40 font-black text-sm no-underline active:scale-[0.97]"
                                                >
                                                    <svg className="w-5 h-5 mr-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                                                    </svg>
                                                    일정 투표하러 가기
                                                </Link>
                                            </div>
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
