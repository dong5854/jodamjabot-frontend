"use client";

import { Suspense } from "react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ChatInput } from "@/features/chat/components/ChatInput";
import { ConverseView } from "@/features/chat/components/ConverseView";
import { OptionView } from "@/features/chat/components/OptionView";
import { SummaryView } from "@/features/chat/components/SummaryView";
import { UserBubble } from "@/features/chat/components/UserBubble";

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
    { label: "#단짠 과자 위주로 탕비실 간식 추천해줘", href: "/chat?mode=option&theme=snack" },
    { label: "#파트원들로 사다리타기 만들어줘", href: "/chat?mode=option&theme=random" },
    { label: "#우리 그룹으로 제비뽑기 해줘", href: "/chat?mode=option&theme=lucky_draw" },
    { label: "#워크샵 차량배차 해줘", href: "/chat?mode=option&theme=car_dispatch" },
    { label: "#회식 메뉴 추천해줘", href: "/menu-recommend" },
    { label: "#회식 일정 뽑아줘", href: "/schedule/create" },
    { label: "#카페 메뉴 투표받아줘", href: "/chat?mode=option&theme=cafe_vote" },
];

function ChatContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const mode = searchParams.get("mode");
    const query = searchParams.get("q");

    const handleChatSubmit = (text) => {
        // 1. 공지/서머리 관련 (입력 키워드에 summary, 썸머리, 공지가 포함되면 summary 모드로 라우팅)
        if (text.toLowerCase().includes("summary") || text.includes("썸머리") || text.includes("공지")) {
            router.push("/chat?mode=summary");
            return;
        }

        // 2. 제비뽑기 관련
        if (text.includes("제비뽑기")) {
            router.push("/chat?mode=option&theme=lucky_draw");
            return;
        }

        // 3. 사다리타기 관련
        if (text.includes("사다리타기")) {
            router.push("/chat?mode=option&theme=random");
            return;
        }

        // 4. 차량배차 관련
        if (text.includes("차량배차") || text.includes("배차")) {
            router.push("/chat?mode=option&theme=car_dispatch");
            return;
        }

        // 5. 회식 일정 관련
        if (text.includes("회식 일정") || text.includes("일정 뽑아줘")) {
            router.push("/schedule/create");
            return;
        }

        // 6. 카페 메뉴 투표 관련 — "카페" + ("메뉴" 또는 "투표") 동시 매칭
        if (text.includes("카페") && (text.includes("메뉴") || text.includes("투표"))) {
            router.push("/chat?mode=option&theme=cafe_vote");
            return;
        }

        // 기본은 mode=converse로 라우팅
        router.push(`/chat?mode=converse&q=${encodeURIComponent(text)}`);
    };

    // 1. 대화형(Converse) 뷰
    if (mode === "converse") {
        return <ConverseView initialQuery={query} />;
    }

    // 2. 옵션형(Option) 뷰
    if (mode === "option") {
        return <OptionView theme={searchParams.get("theme")} />;
    }

    // 3. 서머리(Summary) 뷰
    if (mode === "summary") {
        return <SummaryView />;
    }

    // 4. 기본 화면 (초기 인삿말 화면)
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
                        <Link key={index} href={prompt.href} className="max-w-full">
                            <UserBubble className="hover:bg-gray-200 transition-colors text-left max-w-full cursor-pointer">
                                {prompt.label}
                            </UserBubble>
                        </Link>
                    ))}
                </div>
                
                <div className="flex-grow"></div>
            </div>
        </main>
    );
}

// Next.js App Router에서 useSearchParams를 안전하게 사용하기 위해 Suspense로 감쌉니다.
export default function Page() {
    return (
        <Suspense fallback={<div className="flex items-center justify-center h-full text-gray-500">로딩중...</div>}>
            <ChatContent />
        </Suspense>
    );
}