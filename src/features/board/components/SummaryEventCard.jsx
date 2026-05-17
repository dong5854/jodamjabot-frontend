import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Wand2, Copy, Check, Calendar, MapPin, Utensils, MessageSquare, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { summaryService } from "../services/summaryService";
import { apiClient } from "@/lib/apiClient";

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
    const [isTriggeringFeedback, setIsTriggeringFeedback] = useState(false);
    const [feedbackTriggered, setFeedbackTriggered] = useState(false);

    // 행사 종료 후 3일이 지났는지 확인 (자동 종료 대상 여부)
    const isStale = React.useMemo(() => {
        if (!event.final_date) return false;
        
        try {
            const datePart = String(event.final_date).substring(0, 10);
            const [year, month, day] = datePart.split('-').map(Number);
            
            if (isNaN(year) || isNaN(month) || isNaN(day)) return false;

            const eventDate = new Date(year, month - 1, day);
            const staleThreshold = new Date(eventDate);
            staleThreshold.setDate(staleThreshold.getDate() + 3); // 3일 후

            const today = new Date();
            today.setHours(0, 0, 0, 0);
            staleThreshold.setHours(0, 0, 0, 0);

            return staleThreshold < today;
        } catch (e) {
            return false;
        }
    }, [event.final_date]);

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

    // 피드백 시작 핸들러
    const handleStartFeedback = async () => {
        setIsTriggeringFeedback(true);
        try {
            const res = await apiClient.post(`/api/v1/events/${event.id}/start_feedback`);
            if (res.ok) {
                setFeedbackTriggered(true);
                alert("피드백 수집이 시작되었습니다. 채팅창에서 확인해 보세요!");
            } else {
                throw new Error("피드백 단계 시작에 실패했습니다.");
            }
        } catch (err) {
            console.error("Feedback trigger error:", err);
            setError(err.message || "피드백 수집 시작 중 오류가 발생했습니다.");
        } finally {
            setIsTriggeringFeedback(false);
        }
    };

    const handleCopy = (text, index) => {
        navigator.clipboard.writeText(text);
        setCopiedIndex(index);
        setTimeout(() => setCopiedIndex(null), 2000);
    };

    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden flex flex-col h-full">
            {/* 이벤트 기본 정보 */}
            <div className="p-5 flex flex-col gap-4">
                <div className="w-full">
                    <h3 className="text-lg font-semibold text-gray-900 pb-3 border-b border-gray-100">{event.event_name || event.title}</h3>
                    <div className="flex flex-wrap items-center gap-3 mt-3 text-sm text-gray-600">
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
            </div>

            {/* 에러 메시지 */}
            {error && (
                <div className="p-4 bg-red-50 text-red-600 text-sm border-b border-red-100">
                    {error}
                </div>
            )}

            {/* 로딩 UI (중앙 스피너) */}
            {isGenerating && (
                <div className="p-12 flex flex-col items-center justify-center gap-4 bg-gray-50/30">
                    <div className="relative">
                        <div className="w-12 h-12 border-4 border-brand-green/20 border-t-brand-green rounded-full animate-spin"></div>
                        <Wand2 className="w-5 h-5 text-brand-green absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 animate-pulse" />
                    </div>
                    <div className="flex flex-col items-center gap-1">
                        <p className="text-sm font-bold text-gray-900">AI가 맞춤 공지를 생성하고 있습니다</p>
                        <p className="text-xs text-gray-500">잠시만 기다려 주세요...</p>
                    </div>
                </div>
            )}

            {/* 생성된 3종 코멘트 렌더링 (shadcn Card + Grid -> Stack) */}
            {comments && !isGenerating && (
                <div className="p-5 flex flex-col gap-4 bg-gradient-to-br from-brand-green/5 via-[#10B981]/5 to-brand-yellow/5">
                    <CommentCard 
                        title="정중한 톤" 
                        content={comments.polite_comment || comments.polite_content} 
                        index={1} 
                        copiedIndex={copiedIndex} 
                        onCopy={handleCopy} 
                    />
                    <CommentCard 
                        title="발랄한 톤" 
                        content={comments.cheerful_comment || comments.cheerful_content} 
                        index={2} 
                        copiedIndex={copiedIndex} 
                        onCopy={handleCopy} 
                    />
                    <CommentCard 
                        title="유쾌한 톤" 
                        content={comments.funny_comment || comments.funny_content} 
                        index={3} 
                        copiedIndex={copiedIndex} 
                        onCopy={handleCopy} 
                    />
                </div>
            )}

            {!comments && !isChecking && (
                <div className="p-4 flex sm:justify-end mt-auto">
                    {isStale ? (
                        <Button 
                            onClick={handleStartFeedback} 
                            disabled={isTriggeringFeedback || feedbackTriggered}
                            className={cn(
                                "w-full sm:w-auto min-w-[180px] h-auto py-2.5 px-4 shadow-md text-sm font-bold transition-all",
                                feedbackTriggered 
                                    ? "bg-gray-100 text-gray-500 border-gray-200" 
                                    : "bg-gradient-to-r from-brand-green to-brand-yellow hover:opacity-90 text-white border-0"
                            )}
                        >
                            {isTriggeringFeedback ? (
                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            ) : feedbackTriggered ? (
                                <Check className="w-4 h-4 mr-2" />
                            ) : (
                                <MessageSquare className="w-4 h-4 mr-2" />
                            )}
                            <span>{feedbackTriggered ? "피드백 수집 중" : "피드백 시작하기"}</span>
                        </Button>
                    ) : (
                        <Button 
                            onClick={handleGenerate} 
                            disabled={isGenerating}
                            className="bg-gradient-to-r from-brand-green to-brand-yellow hover:opacity-90 text-white border-0 w-full sm:w-auto min-w-[160px] h-auto py-2.5 px-4 shadow-md text-sm font-bold transition-opacity"
                        >
                            {isGenerating ? (
                                <div className="flex items-center justify-center w-full">
                                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                </div>
                            ) : (
                                <>
                                    <Wand2 className="w-4 h-4 mr-2" />
                                    <span>AI 공지 생성하기</span>
                                </>
                            )}
                        </Button>
                    )}
                </div>
            )}
        </div>
    );
}

/**
 * 개별 코멘트 카드 조각
 */
function CommentCard({ title, content, index, copiedIndex, onCopy }) {
    const isCopied = copiedIndex === index;
    
    return (
        <Card className="flex flex-col h-full hover:shadow-md transition-shadow border-gray-200 border-0 ring-0 shadow-none bg-transparent rounded-none overflow-hidden">
            <CardHeader className="pb-2 border-b border-gray-50 bg-gradient-to-br from-brand-green/10 to-transparent py-3 px-4">
                <div className="flex justify-between items-center gap-2">
                    <CardTitle className="text-base font-semibold text-brand-green">{title}</CardTitle>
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
