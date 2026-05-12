import React, { useState } from "react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { MessageSquare, Heart, Smile, Copy, Check, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * NoticeSentTaskForm Component
 *
 * Displays AI-generated comments across three styles: Polite, Cheerful, and Funny.
 * Integrates state/handlers injected via custom hooks and adheres to fluid, brand-consistent layout guidelines.
 *
 * @param {Object} props
 * @param {Object} props.notice - The notice object containing generated comment contents
 * @param {boolean} props.isSelecting - Status representing if choice updating API call is running
 * @param {Function} props.onSelectNotice - Hook-injected callback to persist notice selection
 */
export function NoticeSentTaskForm({ 
    notice, 
    isSelecting, 
    onSelectNotice,
    // Supporting direct flat props from BoardView task-feed
    postId,
    polite_content,
    cheerful_content,
    funny_content,
    selected_ai_type
}) {
    const [copiedType, setCopiedType] = useState(null);

    const activeNotice = notice || {
        event_id: postId,
        polite_content,
        cheerful_content,
        funny_content,
        selected_ai_type
    };

    const handleCopy = async (text, type) => {
        if (!text) return;
        try {
            await navigator.clipboard.writeText(text);
            setCopiedType(type);
            setTimeout(() => {
                setCopiedType(null);
            }, 2000);
        } catch (err) {
            console.error("복사 실패:", err);
        }
    };

    const cards = [
        {
            type: "polite",
            title: "정중한 스타일",
            description: "사내 공문 및 진중한 격식에 적합",
            icon: <MessageSquare className="w-5 h-5 text-indigo-500" />,
            content: activeNotice?.polite_comment || activeNotice?.polite_content,
        },
        {
            type: "cheerful",
            title: "발랄한 스타일",
            description: "친근하고 긍정적인 무드의 공지에 적합",
            icon: <Heart className="w-5 h-5 text-rose-500" />,
            content: activeNotice?.cheerful_comment || activeNotice?.cheerful_content,
        },
        {
            type: "funny",
            title: "유쾌한 스타일",
            description: "위트 있고 재미있는 팀 분위기에 적합",
            icon: <Smile className="w-5 h-5 text-amber-500" />,
            content: activeNotice?.funny_comment || activeNotice?.funny_content,
        }
    ];

    return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {cards.map((card) => {
                const isSelected = activeNotice?.selected_ai_type?.toUpperCase() === card.type.toUpperCase();

                return (
                    <div
                        key={card.type}
                        className={cn(
                            "rounded-xl transition-all duration-300 relative flex flex-col h-auto",
                            isSelected
                                ? "bg-gradient-to-br from-brand-green via-[#10B981] to-brand-yellow p-[2px] shadow-lg scale-[1.02]"
                                : "border border-gray-150 bg-white hover:border-gray-300 hover:shadow-md"
                        )}
                    >
                        {/* Selected Card utilizes bg-brand-green/10 background, non-selected gets white */}
                        <Card
                            className={cn(
                                "flex flex-col h-full border-0 shadow-none rounded-[10px] overflow-hidden bg-white transition-colors duration-300",
                                isSelected && "bg-brand-green/10"
                            )}
                        >
                            {/* Active Visual Indicator Badge */}
                            {isSelected && (
                                <div className="absolute top-0 right-0">
                                    <div className="bg-brand-green text-white font-bold text-[11px] px-3 py-1 rounded-bl-lg flex items-center gap-1 shadow-sm">
                                        <Check className="w-3.5 h-3.5 stroke-[3]" />
                                        선택됨
                                    </div>
                                </div>
                            )}

                            <CardHeader className="pb-4 pt-6 px-6">
                                <div className="flex items-center gap-2.5 mb-2">
                                    <div className="p-2 bg-gray-50 rounded-lg border border-gray-150">
                                        {card.icon}
                                    </div>
                                    <CardTitle className="text-lg font-bold text-gray-900">{card.title}</CardTitle>
                                </div>
                                <CardDescription className="text-xs text-gray-500">{card.description}</CardDescription>
                            </CardHeader>

                            <CardContent className="flex-grow px-6 py-2">
                                {/* Whitespace preservation + fluid padding & heights */}
                                <div className={cn(
                                    "rounded-xl p-4 border h-auto whitespace-pre-wrap text-sm text-gray-700 leading-relaxed font-medium transition-colors",
                                    isSelected
                                        ? "bg-white/80 border-brand-green/20"
                                        : "bg-gray-50/50 border-gray-150"
                                )}>
                                    {card.content || "공지 텍스트를 불러오지 못했습니다."}
                                </div>
                            </CardContent>

                            <CardFooter className="pt-4 pb-6 px-6 flex gap-3">
                                {/* Copy Button: Icon only, centered, w-5 h-5 icon, p-3 padding for square look, h-auto */}
                                <Button
                                    variant="outline"
                                    onClick={() => handleCopy(card.content, card.type)}
                                    className="p-3 h-auto bg-white hover:bg-gray-50 text-gray-700 border border-gray-200 rounded-lg shadow-sm flex items-center justify-center transition-colors shrink-0"
                                    title="복사하기"
                                >
                                    {copiedType === card.type ? (
                                        <Check className="w-5 h-5 text-brand-green stroke-[3]" />
                                    ) : (
                                        <Copy className="w-5 h-5 text-gray-500" />
                                    )}
                                </Button>

                                {/* Select Button (공지선택): Placed at the bottom for encouraging action */}
                                <Button
                                    onClick={() => onSelectNotice(card.type)}
                                    disabled={isSelecting}
                                    className={cn(
                                        "flex-1 font-bold transition-all h-10 shadow-sm rounded-lg",
                                        isSelected
                                            ? "bg-brand-green hover:bg-brand-green text-white cursor-default"
                                            : "bg-brand-green hover:bg-brand-green/90 text-white"
                                    )}
                                >
                                    {isSelecting ? (
                                        <div className="flex items-center justify-center gap-2">
                                            <Loader2 className="w-4 h-4 animate-spin text-brand-green" />
                                            <span>선택 중...</span>
                                        </div>
                                    ) : isSelected ? (
                                        <div className="flex items-center justify-center gap-1.5">
                                            <Check className="w-4 h-4 stroke-[3]" />
                                            <span>선택 완료</span>
                                        </div>
                                    ) : (
                                        <span>공지선택</span>
                                    )}
                                </Button>
                            </CardFooter>
                        </Card>
                    </div>
                );
            })}
        </div>
    );
}
