"use client";

import { MessageList } from "./MessageList";
import { Send } from "lucide-react";
import { RestaurantForm, restaurantConfig } from "./forms/RestaurantForm";
import { SnackForm, snackConfig } from "./forms/SnackForm";
import { RandomForm, randomConfig } from "./forms/RandomForm";
import { useOptionForm } from "../hooks/useOptionForm";

// 테마별 폼과 메타데이터(안내문구, 요약로직)를 매핑하는 레지스트리
const THEME_REGISTRY = {
    restaurant: { Component: RestaurantForm, ...restaurantConfig },
    snack: { Component: SnackForm, ...snackConfig },
    random: { Component: RandomForm, ...randomConfig }
};

export function OptionView({ theme }) {
    const currentTheme = THEME_REGISTRY[theme] || THEME_REGISTRY.restaurant;
    const { Component: FormComponent } = currentTheme;

    // UI 컴포넌트는 상태와 로직을 알 필요 없이 훅에서 주입받기만 함
    const { messages, isLoading, formData, handleChange, handleSubmit } = useOptionForm(theme, currentTheme);


    return (
        <div className="flex flex-col h-full bg-white">
            {/* 상단 대화창 영역 */}
            <MessageList messages={messages} isLoading={isLoading} />

            {/* 하단 설문(폼) 영역 */}
            <div className="flex flex-col flex-shrink-0 relative z-10 max-h-[40vh]">

                {/* 우측 상단 플로팅 전송 버튼 (폼과 대화창 경계에 위치, 중앙 너비 max-w-3xl에 맞춤) */}
                <div className="absolute top-0 left-0 w-full flex justify-center z-30 pointer-events-none">
                    <div className="max-w-3xl w-full relative">
                        <button
                            onClick={handleSubmit}
                            disabled={isLoading}
                            className={`pointer-events-auto absolute right-4 sm:right-6 -translate-y-1/2 w-14 h-14 rounded-full bg-gradient-to-r from-brand-green to-brand-yellow flex items-center justify-center transition-transform shadow-[0_4px_15px_rgba(0,0,0,0.15)] ${isLoading ? "opacity-50 cursor-not-allowed" : "hover:scale-105 cursor-pointer"}`}
                        >
                            <style>{`
                                @keyframes gentlePing {
                                    0% { transform: scale(1); opacity: 0.5; }
                                    100% { transform: scale(1.4); opacity: 0; }
                                }
                                .animate-gentle-ping {
                                    animation: gentlePing 2.5s cubic-bezier(0, 0, 0.2, 1) infinite;
                                }
                            `}</style>
                            {/* 천천히, 작게 퍼져나가는 파동 애니메이션 */}
                            {!isLoading && (
                                <div className="absolute inset-0 rounded-full bg-brand-yellow animate-gentle-ping"></div>
                            )}
                            <Send className="w-5 h-5 text-white ml-0.5 relative z-10" />
                        </button>
                    </div>
                </div>

                {/* 실제 폼 입력 영역 */}
                <div className="p-4 sm:p-6 bg-white overflow-y-auto flex-grow shadow-[0_-5px_20px_-15px_rgba(0,0,0,0.1)]">
                    <div className="max-w-3xl mx-auto relative">
                        <FormComponent formData={formData} onChange={handleChange} isLoading={isLoading} />
                    </div>
                </div>
            </div>
        </div>
    );
}
