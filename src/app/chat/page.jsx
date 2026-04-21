"use client";

import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChatInput } from "@/features/chat/components/ChatInput";

// --- 상수 및 데이터 (Constants & Data) ---
const CHAT_TEXTS = {
    greetingPrefix: "안녕하세요, ",
    greetingHighlight: "조직문화담당자",
    greetingSuffix: " 여러분!",
    subGreeting: "무엇을 도와드릴까요?",
    inputPlaceholder: "여기에 프롬프트를 입력하세요...",
};

const SUGGESTED_PROMPTS = [
    { label: "#회식 장소 추천해줘", href: "/chat?mode=option&theme=restaurant" },
    { label: "#탕비실 간식 추천해줘", href: "/chat?mode=option&theme=snack" },
    { label: "#파트원들로 사다리타기 만들어줘", href: "/chat?mode=option&theme=random" },
];

export default function Page() {
    const router = useRouter();

    const handleChatSubmit = (query) => {
        router.push(`/chat?mode=chat&q=${encodeURIComponent(query)}`);
    };

    return (
        <main className="flex flex-col items-center justify-center h-full bg-gray-50">
            <div className="w-full max-w-2xl px-4 flex flex-col items-center">
                <div className="flex-grow"></div>
                
                {/* Greeting Area */}
                <div className="mb-8 text-center">
                    <h1 className="text-2xl md:text-3xl font-bold text-gray-700 whitespace-nowrap">
                        {CHAT_TEXTS.greetingPrefix}
                        <span className="bg-gradient-to-r from-brand-green to-brand-yellow bg-clip-text text-transparent font-extrabold">
                            {CHAT_TEXTS.greetingHighlight}
                        </span>{' '}
                        {CHAT_TEXTS.greetingSuffix}
                    </h1>
                    <p className="text-gray-500 mt-2">
                        {CHAT_TEXTS.subGreeting}
                    </p>
                </div>

                {/* Chat Input Component */}
                <ChatInput 
                    className="w-full mb-4" 
                    placeholder={CHAT_TEXTS.inputPlaceholder} 
                    onEnter={handleChatSubmit}
                />

                {/* Suggested Prompts (Bubble Buttons) */}
                <div className="flex flex-col items-end gap-2 w-full">
                    {SUGGESTED_PROMPTS.map((prompt, index) => (
                        <Link key={index} href={prompt.href}>
                            <Button className="bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-2xl rounded-tr-none border-none shadow-none px-4 py-2 h-auto text-sm">
                                {prompt.label}
                            </Button>
                        </Link>
                    ))}
                </div>
                
                <div className="flex-grow"></div>
            </div>
        </main>
    );
}