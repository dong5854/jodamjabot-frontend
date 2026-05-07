import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Wand2, Copy, Check, Calendar, MapPin, Utensils } from "lucide-react";
import { cn } from "@/lib/utils";
import { summaryService } from "../services/summaryService";

/**
 * 개별 완료된 행사를 표시하고 AI 공지 코멘트를 보여주는 카드 컴포넌트
 * @param {Object} props
 * @param {Object} props.event - 행사 정보 객체
 * @param {Function} props.onGenerateSummary - 공지 생성 핸들러
 * @param {boolean} props.isGenerating - 현재 생성 중 여부
 */
export function SummaryEventCard({ event, onGenerateSummary, isGenerating }) {
    const [copiedIndex, setCopiedIndex] = useState(null);
    const [comments, setComments] = useState(null);
    const [isChecking, setIsChecking] = useState(true);
    const [error, setError] = useState(null);

    // 컴포넌트 마운트 시 기존 AI 코멘트가 있는지 확인
    useEffect(() => {
        let isMounted = true;
        async function checkComments() {
            try {
                const existing = await summaryService.checkEventSummary(event.id);
                if (isMounted && existing) {
                    setComments(existing);
                }
            } catch (err) {
                console.error("AI 코멘트 확인 실패:", err);
            } finally {
                if (isMounted) {
                    setIsChecking(false);
                }
            }
        }
        checkComments();
        return () => { isMounted = false; };
    }, [event.id]);

    // AI 공지 생성 버튼 클릭 핸들러
    const handleGenerate = async () => {
        if (!onGenerateSummary) return;
        try {
            setError(null);
            const newComments = await onGenerateSummary(event.id);
            if (newComments) {
                setComments(newComments);
            }
        } catch (err) {
            setError("공지 생성 중 오류가 발생했습니다.");
        }
    };

    const handleCopy = (text, index) => {
        navigator.clipboard.writeText(text);
        setCopiedIndex(index);
        setTimeout(() => setCopiedIndex(null), 2000);
    };

    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            {/* 이벤트 기본 정보 헤더 */}
            <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-100 bg-gray-50/50">
                <div>
                    <h3 className="text-lg font-bold text-gray-900">{event.event_name || event.title}</h3>
                    <div className="flex flex-wrap items-center gap-3 mt-2 text-sm text-gray-600">
                        <span className="flex items-center gap-1.5 bg-white px-2.5 py-1 rounded-md border border-gray-200 shadow-sm">
                            <Calendar className="w-4 h-4 text-brand-green" />
                            {event.final_date || "미정"}
                        </span>
                        <span className="flex items-center gap-1.5 bg-white px-2.5 py-1 rounded-md border border-gray-200 shadow-sm">
                            <MapPin className="w-4 h-4 text-brand-green" />
                            {event.final_restaurant || "미정"}
                        </span>
                        <span className="flex items-center gap-1.5 bg-white px-2.5 py-1 rounded-md border border-gray-200 shadow-sm">
                            <Utensils className="w-4 h-4 text-brand-green" />
                            {event.meal_type === "LUNCH" ? "점심" : "저녁"}
                        </span>
                    </div>
                </div>
                
                {!comments && !isChecking && (
                    <Button 
                        onClick={handleGenerate} 
                        disabled={isGenerating}
                        className="bg-brand-green hover:bg-brand-green/90 min-w-[140px] sm:min-w-0 sm:w-auto h-auto py-3 px-4 shadow-sm"
                    >
                        {isGenerating ? (
                            <div className="flex items-center justify-center w-full">
                                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                            </div>
                        ) : (
                            <>
                                {/* 모바일에서는 아이콘만, 데스크탑에서는 텍스트 포함 */}
                                <div className="flex sm:hidden items-center justify-center w-full">
                                    <Wand2 className="w-5 h-5" />
                                </div>
                                <div className="hidden sm:flex items-center gap-2">
                                    <Wand2 className="w-4 h-4" />
                                    <span>AI 공지 생성하기</span>
                                </div>
                            </>
                        )}
                    </Button>
                )}
            </div>

            {/* 에러 메시지 */}
            {error && (
                <div className="p-4 bg-red-50 text-red-600 text-sm border-b border-red-100">
                    {error}
                </div>
            )}

            {/* 로딩 UI 스켈레톤 (3열 그리드) */}
            {isGenerating && (
                <div className="p-5 grid grid-cols-1 md:grid-cols-3 gap-5">
                    {[1, 2, 3].map((i) => (
                        <Card key={i} className="flex flex-col h-auto">
                            <CardHeader className="pb-3 border-b border-gray-100 py-3">
                                <Skeleton className="h-5 w-2/3 mb-2" />
                                <Skeleton className="h-3 w-1/2" />
                            </CardHeader>
                            <CardContent className="pt-4 space-y-2 py-3">
                                <Skeleton className="h-4 w-full" />
                                <Skeleton className="h-4 w-full" />
                                <Skeleton className="h-4 w-5/6" />
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}

            {/* 생성된 3종 코멘트 렌더링 (shadcn Card + Grid) */}
            {comments && !isGenerating && (
                <div className="p-5 grid grid-cols-1 md:grid-cols-3 gap-5 bg-gradient-to-br from-brand-green/5 via-[#10B981]/5 to-brand-yellow/5">
                    <CommentCard 
                        title="정중한 스타일" 
                        description="전체 공지에 적합"
                        content={comments.polite_comment} 
                        index={1} 
                        copiedIndex={copiedIndex} 
                        onCopy={handleCopy} 
                    />
                    <CommentCard 
                        title="발랄한 스타일" 
                        description="친근한 분위기"
                        content={comments.cheerful_comment} 
                        index={2} 
                        copiedIndex={copiedIndex} 
                        onCopy={handleCopy} 
                    />
                    <CommentCard 
                        title="유쾌한 스타일" 
                        description="재미있는 공지"
                        content={comments.funny_comment} 
                        index={3} 
                        copiedIndex={copiedIndex} 
                        onCopy={handleCopy} 
                    />
                </div>
            )}
        </div>
    );
}

/**
 * 개별 코멘트 카드 조각
 */
function CommentCard({ title, description, content, index, copiedIndex, onCopy }) {
    const isCopied = copiedIndex === index;
    
    return (
        <Card className="flex flex-col h-full bg-white shadow-sm hover:shadow-md transition-shadow overflow-hidden border-gray-200">
            <CardHeader className="pb-3 border-b border-gray-50 bg-gradient-to-br from-brand-green/10 to-transparent py-3 px-4">
                <div className="flex justify-between items-start gap-2">
                    <div>
                        <CardTitle className="text-base font-bold text-brand-green">{title}</CardTitle>
                        <p className="text-xs text-gray-500 mt-0.5">{description}</p>
                    </div>
                    <Button 
                        variant="ghost" 
                        size="icon" 
                        onClick={() => onCopy(content, index)}
                        className="h-8 w-8 text-gray-400 hover:text-brand-green shrink-0"
                        title="복사하기"
                    >
                        {isCopied ? <Check className="h-4 w-4 text-brand-green" /> : <Copy className="h-4 w-4" />}
                    </Button>
                </div>
            </CardHeader>
            <CardContent className="pt-4 flex-grow px-4 py-3">
                <div className="h-auto whitespace-pre-wrap text-sm text-gray-700 leading-relaxed font-medium">
                    {content}
                </div>
            </CardContent>
        </Card>
    );
}
