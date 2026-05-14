"use client";

import { useCallback, useState } from "react";
import { MessageList } from "./MessageList";
import { Send } from "lucide-react";
import { RestaurantForm, restaurantConfig } from "./forms/RestaurantForm";
import { SnackForm, snackConfig } from "./forms/SnackForm";
import { RandomForm, randomConfig } from "./forms/RandomForm";
import { LuckyDrawForm, luckyDrawConfig } from "./forms/LuckyDrawForm";
import { CarDispatchForm, carDispatchConfig } from "./forms/CarDispatchForm";
import { CarDispatchVoteEmbed, carDispatchVoteEmbedConfig } from "./forms/CarDispatchVoteEmbed";
import { CafeVoteEmbed, cafeVoteEmbedConfig } from "./forms/CafeVoteEmbed";
import { useOptionForm } from "../hooks/useOptionForm";

// 테마별 폼과 메타데이터(안내문구, 요약로직)를 매핑하는 레지스트리.
// `embed: true` 인 테마는 표준 (formData, onChange, isLoading) 시그니처 대신
// 자체 상태를 가진 임베드 컴포넌트로 폼 영역을 통째로 갈아끼운다.
const THEME_REGISTRY = {
    restaurant: { Component: RestaurantForm, ...restaurantConfig },
    snack: { Component: SnackForm, ...snackConfig },
    random: { Component: RandomForm, ...randomConfig },
    lucky_draw: { Component: LuckyDrawForm, ...luckyDrawConfig },
    car_dispatch: { Component: CarDispatchVoteEmbed, ...carDispatchVoteEmbedConfig },
    cafe_vote: { Component: CafeVoteEmbed, ...cafeVoteEmbedConfig },
};

export function OptionView({ theme }) {
    const currentTheme = THEME_REGISTRY[theme] || THEME_REGISTRY.restaurant;
    if (currentTheme.embed) {
        return <EmbeddedThemeView theme={theme} themeConfig={currentTheme} />;
    }
    return <StandardThemeView theme={theme} themeConfig={currentTheme} />;
}

function StandardThemeView({ theme, themeConfig }) {
    const { Component: FormComponent } = themeConfig;
    const { messages, isLoading, formData, handleChange, handleSubmit } = useOptionForm(theme, themeConfig);

    return (
        <div className="flex flex-col h-full bg-white">
            <MessageList messages={messages} isLoading={isLoading} />

            <div className="flex flex-col flex-shrink-0 relative z-10 max-h-[40vh]">
                <div className="absolute top-0 left-0 w-full flex justify-center z-30 pointer-events-none">
                    <div className="max-w-3xl w-full relative">
                        <button
                            onClick={handleSubmit}
                            disabled={isLoading}
                            className={`pointer-events-auto absolute right-4 sm:right-6 -translate-y-1/2 w-14 h-14 rounded-full bg-brand-green flex items-center justify-center transition-transform shadow-[0_4px_15px_rgba(0,0,0,0.15)] ${isLoading ? "opacity-50 cursor-not-allowed" : "hover:scale-105 cursor-pointer"}`}
                        >
                            {!isLoading && (
                                <div className="absolute inset-0 rounded-full bg-brand-green animate-gentle-ping"></div>
                            )}
                            <Send className="w-5 h-5 text-white ml-0.5 relative z-10" />
                        </button>
                    </div>
                </div>

                <div className="p-4 sm:p-6 bg-white overflow-y-auto flex-grow shadow-[0_-5px_20px_-15px_rgba(0,0,0,0.1)]">
                    <div className="max-w-3xl mx-auto relative">
                        <FormComponent formData={formData} onChange={handleChange} isLoading={isLoading} />
                    </div>
                </div>
            </div>
        </div>
    );
}

function EmbeddedThemeView({ theme, themeConfig }) {
    const { Component: FormComponent } = themeConfig;
    const { messages, isLoading, formData, handleChange, handleSubmit } = useOptionForm(theme, themeConfig);

    return (
        <div className="flex flex-col h-full bg-white">
            <MessageList messages={messages} isLoading={isLoading} />

            <div className="flex flex-col flex-shrink-0 relative z-10 max-h-[60vh]">
                <div className="p-4 sm:p-6 bg-white overflow-y-auto flex-grow shadow-[0_-5px_20px_-15px_rgba(0,0,0,0.1)]">
                    <div className="max-w-3xl mx-auto relative">
                        <FormComponent 
                            formData={formData} 
                            onChange={handleChange} 
                            onSubmit={handleSubmit}
                            isLoading={isLoading} 
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}
