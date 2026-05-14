"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, Send, Clock, Trash2, ArrowRight, Info, Utensils, PauseCircle, Wand2 } from "lucide-react";
import { FormInput, FormSelect, COMMON_CLASSES } from "@/components/common/FormControls";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { useMenuRecommend } from "@/features/recommend/hooks/useMenuRecommend";
import { WorkflowDebugMonitor } from "@/components/debug/WorkflowDebugMonitor";
import { STAGE_MAP } from "@/context/EventContext";

export function MenuRecTaskForm({ post, isAdminMode, onDelete }) {
    const {
        step, events, selectedEventId, setSelectedEventId,
        date, setDate, mealType, setMealType,
        weatherInfo, recommendations,
        selectedMenu, setSelectedMenu,
        isLoading, error,
        handleSelectEvent, handleConfirmInfo, handleSelectMenu,
    } = useMenuRecommend();

    // 일관된 뱃지 스타일 적용 (ViewFormPattern 준수)
    const statusConfig = { 
        text: "메뉴 추천", 
        bg: "bg-brand-green text-white", 
        icon: <Utensils className="w-3 h-3 mr-1" />
    };

    if (!isAdminMode) return null;

    const eventOptions = events.map(event => ({
        value: event.id.toString(),
        label: event.event_name || event.name || `이벤트 ID: ${event.id} (${event.final_date || event.event_date || event.date})`
    }));

    return (
        <Card className="overflow-hidden border-0 h-full w-full rounded-[20px] bg-white flex flex-col shadow-sm border border-gray-100">
            {/* 상단 헤더 영역 */}
            <CardHeader className="bg-white pb-4 border-b border-gray-50 px-6 shrink-0">
                <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                        <span className={cn(
                            "flex items-center text-[11px] font-bold px-2 py-0.5 rounded-full",
                            statusConfig.bg
                        )}>
                            {statusConfig.icon}
                            {statusConfig.text}
                        </span>
                        <span className="text-[11px] text-gray-400 font-medium">
                            {post.createdAt?.substring(0, 10).replace(/-/g, '. ')}
                        </span>
                    </div>
                    
                    <div className="flex items-center gap-1.5">
                        <Button 
                            variant="ghost" 
                            size="sm" 
                            onClick={onDelete}
                            className="h-7 w-7 p-0 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-lg"
                            title="태스크 삭제"
                        >
                            <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                    </div>
                </div>
                
                <CardTitle className="text-xl font-bold text-gray-900 mb-1">{post.title || "메뉴 추천 로직 진행"}</CardTitle>
                <CardDescription className="text-sm text-gray-400 flex items-center gap-1">
                    <Info className="w-3 h-3" /> 관리자 도구 • 조담봇이 이벤트와 날씨를 고려해 최적의 메뉴를 찾습니다.
                </CardDescription>
            </CardHeader>
            
            <CardContent className="pt-6 pb-8 flex-grow px-6 overflow-y-auto max-h-[600px] custom-scrollbar relative">
                {isAdminMode && (
                    <WorkflowDebugMonitor 
                        eventId={post.eventId}
                        threadId={post.threadId}
                        status={post.status}
                        nextNode={post.nextNode}
                        stageInfo={STAGE_MAP[post.status] || STAGE_MAP.PENDING}
                    />
                )}

                {error && (
                    <div className="px-4 py-3 mb-5 mt-4 rounded-2xl bg-red-50 border border-red-100 text-sm text-red-600 flex items-center gap-2 animate-in fade-in">
                        <span>⚠️</span> {error}
                    </div>
                )}

                <div className="space-y-6 mt-4">
                    {/* [1단계: 이벤트 선택] */}
                    {step >= 1 && (
                        <div className={cn(
                            "bg-gray-50/80 p-5 rounded-2xl border border-gray-100/50 transition-all duration-300",
                            step > 1 ? "opacity-60 cursor-not-allowed" : "animate-in slide-in-from-bottom-4 shadow-sm"
                        )}>
                            <div className="flex items-center gap-2 mb-4">
                                <div className="w-6 h-6 rounded-lg bg-brand-green/10 text-brand-green flex items-center justify-center font-bold text-sm shrink-0">1</div>
                                <h3 className="text-base font-bold text-gray-900">이벤트를 선택해 주세요</h3>
                            </div>
                            
                            <div className="space-y-4">
                                <FormSelect
                                    label="예정된 이벤트"
                                    name="event"
                                    value={selectedEventId?.toString() || ""}
                                    onChange={(e) => setSelectedEventId(e.target.value)}
                                    options={eventOptions}
                                    placeholder="이벤트를 선택하세요"
                                    disabled={step > 1 || isLoading}
                                />
                                
                                {step === 1 && (
                                    <Button
                                        onClick={handleSelectEvent}
                                        disabled={!selectedEventId}
                                        className={cn(
                                            "w-full h-12 rounded-2xl font-bold text-[15px] transition-all shadow-md",
                                            "bg-gray-800 hover:bg-gray-700 text-white",
                                            "disabled:bg-gray-200 disabled:text-gray-400 disabled:shadow-none"
                                        )}
                                    >
                                        다음 단계로
                                    </Button>
                                )}
                            </div>
                        </div>
                    )}

                    {/* [2단계: 정보 확인 및 수정] */}
                    {step >= 2 && (
                        <div className={cn(
                            "bg-gray-50/80 p-5 rounded-2xl border border-gray-100/50 transition-all duration-300",
                            step > 2 ? "opacity-60 cursor-not-allowed" : "animate-in slide-in-from-bottom-4 shadow-sm"
                        )}>
                            <div className="flex items-center gap-2 mb-4">
                                <div className="w-6 h-6 rounded-lg bg-brand-green/10 text-brand-green flex items-center justify-center font-bold text-sm shrink-0">2</div>
                                <h3 className="text-base font-bold text-gray-900">회식 일정 확인</h3>
                            </div>
                            
                            <div className="grid grid-cols-1 gap-4 mb-5">
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 mb-1.5 ml-1">날짜</label>
                                    <Input
                                        type="date"
                                        value={date}
                                        onChange={(e) => setDate(e.target.value)}
                                        disabled={step > 2 || isLoading}
                                        className={COMMON_CLASSES.input}
                                    />
                                </div>
                                <FormSelect
                                    label="식사 타입"
                                    name="mealType"
                                    value={mealType}
                                    onChange={(e) => setMealType(e.target.value)}
                                    options={[
                                        { value: "점심", label: "점심" },
                                        { value: "저녁", label: "저녁" }
                                    ]}
                                    disabled={step > 2 || isLoading}
                                />
                            </div>

                            {step === 2 && (
                                <Button
                                    onClick={handleConfirmInfo}
                                    disabled={isLoading}
                                    className={cn(
                                        "w-full h-12 rounded-2xl font-bold text-[15px] transition-all shadow-lg flex items-center justify-center gap-2",
                                        "bg-gradient-to-r from-brand-green to-emerald-500 hover:from-brand-green/90 hover:to-emerald-500/90 text-white",
                                        "disabled:from-gray-200 disabled:to-gray-200 disabled:text-gray-400 disabled:shadow-none"
                                    )}
                                >
                                    {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <ArrowRight className="w-5 h-5" />}
                                    메뉴 추천 받기
                                </Button>
                            )}
                        </div>
                    )}

                    {/* [3단계: API 연동 및 결과 표시] */}
                    {step === 3 && (
                        <div className="bg-white p-5 rounded-2xl border border-brand-green/20 shadow-md animate-in slide-in-from-bottom-4">
                            <div className="flex items-center gap-2 mb-5">
                                <div className="w-6 h-6 rounded-lg bg-brand-green text-white flex items-center justify-center font-bold text-sm shrink-0 shadow-sm">3</div>
                                <h3 className="text-base font-bold text-gray-900">메뉴 추천 결과</h3>
                            </div>

                            {isLoading ? (
                                <div className="flex flex-col items-center justify-center py-10 space-y-3">
                                    <Loader2 className="w-8 h-8 text-brand-green animate-spin" />
                                    <p className="text-sm text-gray-500 font-medium">최적의 메뉴를 찾고 있습니다...</p>
                                </div>
                            ) : (
                                <div className="space-y-6">
                                    {/* 날씨 정보 카드 */}
                                    <div className="bg-gradient-to-r from-brand-green/5 to-emerald-500/5 p-4 rounded-xl border border-brand-green/10 flex items-center gap-3">
                                        <div className="text-2xl flex-shrink-0">🌤️</div>
                                        <div>
                                            <p className="text-[13px] text-gray-800">
                                                <span className="font-bold text-brand-green">{date}</span> 날씨는{" "}
                                                <span className="font-bold text-gray-900">{weatherInfo}</span>
                                            </p>
                                        </div>
                                    </div>

                                    {recommendations && (
                                        <div className="space-y-6">
                                            {/* 일반 추천 영역 */}
                                            {recommendations.standard_menu && (
                                                <div className="space-y-3">
                                                    <h4 className="font-bold text-gray-800 flex items-center gap-2 text-[14px]">
                                                        <span className="w-2 h-2 rounded-full bg-brand-green"></span> 
                                                        대중적인 메뉴 (Standard)
                                                    </h4>
                                                    <div className="grid grid-cols-1 gap-2.5">
                                                        {recommendations.standard_menu.map((menu, idx) => (
                                                            <div key={idx} className="bg-gray-50 p-4 rounded-xl border border-gray-100 hover:border-brand-green/30 transition-colors">
                                                                <h5 className="font-bold text-brand-green text-[14px] mb-1">{menu.name}</h5>
                                                                <p className="text-[12px] text-gray-600 mb-2.5">{menu.description}</p>
                                                                <div className="text-[11px] text-gray-500 bg-white p-2.5 rounded-lg border border-gray-100 flex items-start gap-1.5 shadow-sm">
                                                                    <span className="font-semibold text-gray-700 shrink-0">💡</span>
                                                                    <span>{menu.reason}</span>
                                                                </div>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}
                                            
                                            {/* 참신한 추천 영역 */}
                                            {recommendations.trendy_menu && (
                                                <div className="space-y-3">
                                                    <h4 className="font-bold text-gray-800 flex items-center gap-2 text-[14px]">
                                                        <span className="w-2 h-2 rounded-full bg-orange-400"></span> 
                                                        참신한 메뉴 (Trendy)
                                                    </h4>
                                                    <div className="grid grid-cols-1 gap-2.5">
                                                        {recommendations.trendy_menu.map((menu, idx) => (
                                                            <div key={idx} className="bg-orange-50/50 p-4 rounded-xl border border-orange-100 hover:border-orange-300 transition-colors">
                                                                <h5 className="font-bold text-orange-500 text-[14px] mb-1">{menu.name}</h5>
                                                                <p className="text-[12px] text-gray-600 mb-2.5">{menu.description}</p>
                                                                <div className="text-[11px] text-gray-500 bg-white p-2.5 rounded-lg border border-gray-100 flex items-start gap-1.5 shadow-sm">
                                                                    <span className="font-semibold text-gray-700 shrink-0">💡</span>
                                                                    <span>{menu.reason}</span>
                                                                </div>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    )}

                                    {/* 최종 메뉴 선택 입력 영역 */}
                                    <div className="pt-5 border-t border-gray-100 mt-6">
                                        <h4 className="text-[14px] font-bold text-gray-900 mb-3">
                                            최종 선택 메뉴
                                        </h4>
                                        <div className="flex gap-2.5">
                                            <div className="flex-grow">
                                                <FormInput
                                                    name="selectedMenu"
                                                    placeholder="메뉴 입력 (예: 삼겹살)"
                                                    value={selectedMenu}
                                                    onChange={(e) => setSelectedMenu(e.target.value)}
                                                    disabled={isLoading}
                                                />
                                            </div>
                                            <Button
                                                onClick={handleSelectMenu}
                                                disabled={isLoading || !selectedMenu?.trim()}
                                                className={cn(
                                                    "w-24 h-[46px] rounded-xl font-bold text-[14px] shrink-0 transition-all shadow-md",
                                                    "bg-gray-800 hover:bg-gray-700 text-white",
                                                    "disabled:bg-gray-200 disabled:text-gray-400 disabled:shadow-none flex items-center justify-center"
                                                )}
                                            >
                                                {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : "확정"}
                                            </Button>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </CardContent>
        </Card>
    );
}
