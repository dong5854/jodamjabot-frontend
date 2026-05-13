"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, Send, Clock, Trash2, ArrowRight } from "lucide-react";
import { FormInput, FormSelect, COMMON_CLASSES } from "@/components/common/FormControls";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { useMenuRecommend } from "@/features/recommend/hooks/useMenuRecommend";

export function MenuRecTaskForm({ post, isAdminMode, onDelete }) {
    const {
        step, events, selectedEventId, setSelectedEventId,
        date, setDate, mealType, setMealType,
        weatherInfo, recommendations,
        selectedMenu, setSelectedMenu,
        isLoading, error,
        handleSelectEvent, handleConfirmInfo, handleSelectMenu,
    } = useMenuRecommend();

    const statusConfig = { text: "메뉴 추천", bg: "bg-brand-green/10", color: "text-brand-green" };

    if (!isAdminMode) return null;

    const eventOptions = events.map(event => ({
        value: event.id.toString(),
        label: event.event_name || event.name || `이벤트 ID: ${event.id} (${event.final_date || event.event_date || event.date})`
    }));

    return (
        <Card className="overflow-hidden border-0 h-full w-full rounded-[10px] bg-white flex flex-col relative">
            <CardHeader className="bg-gray-50/50 pb-4 border-b border-gray-100 shrink-0">
                <div className="flex items-center justify-between mb-2">
                    <span className={cn("text-xs font-bold px-2.5 py-1 rounded-md", statusConfig.bg, statusConfig.color)}>
                        {statusConfig.text}
                    </span>
                    <div className="flex items-center gap-2">
                        <span className="text-xs text-gray-500 flex items-center">
                            <Clock className="w-3 h-3 mr-1" />
                            {post.createdAt?.substring(0, 10).replace(/-/g, '. ')}
                        </span>
                        <Button 
                            variant="ghost" 
                            size="sm" 
                            onClick={onDelete}
                            className="h-7 w-7 p-0 text-gray-400 hover:text-red-500 hover:bg-red-50"
                        >
                            <Trash2 className="w-4 h-4" />
                        </Button>
                    </div>
                </div>
                <CardTitle className="text-lg leading-snug font-bold text-gray-800">{post.title || "메뉴 추천"}</CardTitle>
                <CardDescription className="text-sm text-gray-500">
                    관리자 도구 • 조담봇이 이벤트와 날씨를 고려해 최적의 메뉴를 찾아드립니다.
                </CardDescription>
            </CardHeader>
            
            <CardContent className="pt-5 pb-8 flex-grow relative overflow-y-auto">
                {error && (
                    <div className="px-4 py-3 mb-4 rounded-xl bg-red-50 border border-red-100 text-sm text-red-600 flex items-center gap-2 animate-in fade-in">
                        <span>⚠️</span> {error}
                    </div>
                )}

                <div className="space-y-6">
                    {/* [1단계: 이벤트 선택] */}
                    {step >= 1 && (
                        <div className={cn(
                            "bg-gray-50/50 p-4 rounded-xl border border-gray-100 transition-all duration-300",
                            step > 1 ? "opacity-60 cursor-not-allowed" : "animate-in slide-in-from-bottom-4 shadow-sm"
                        )}>
                            <div className="flex items-center gap-2 mb-4">
                                <div className="w-6 h-6 rounded-full bg-brand-green/10 text-brand-green flex items-center justify-center font-bold text-sm">1</div>
                                <h3 className="text-base font-bold text-gray-800">이벤트를 선택해 주세요</h3>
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
                                        className="w-full bg-gray-800 hover:bg-gray-700 text-white h-[42px] text-sm rounded-lg transition-all"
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
                            "bg-gray-50/50 p-4 rounded-xl border border-gray-100 transition-all duration-300",
                            step > 2 ? "opacity-60 cursor-not-allowed" : "animate-in slide-in-from-bottom-4 shadow-sm"
                        )}>
                            <div className="flex items-center gap-2 mb-4">
                                <div className="w-6 h-6 rounded-full bg-brand-green/10 text-brand-green flex items-center justify-center font-bold text-sm">2</div>
                                <h3 className="text-base font-bold text-gray-800">회식 일정 확인</h3>
                            </div>
                            
                            <div className="grid grid-cols-1 gap-4 mb-4">
                                <div>
                                    <label className="block text-xs font-semibold text-gray-500 mb-1.5 ml-1">날짜</label>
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
                                    className="w-full bg-gradient-to-r from-brand-green to-brand-yellow text-white h-[42px] text-sm rounded-lg hover:opacity-90 shadow-md transition-all flex items-center justify-center gap-2"
                                >
                                    {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <ArrowRight className="w-4 h-4" />}
                                    메뉴 추천 받기
                                </Button>
                            )}
                        </div>
                    )}

                    {/* [3단계: API 연동 및 결과 표시] */}
                    {step === 3 && (
                        <div className="bg-white p-4 rounded-xl border border-brand-green/20 shadow-sm animate-in slide-in-from-bottom-4">
                            <div className="flex items-center gap-2 mb-4">
                                <div className="w-6 h-6 rounded-full bg-brand-green/10 text-brand-green flex items-center justify-center font-bold text-sm">3</div>
                                <h3 className="text-base font-bold text-gray-800">메뉴 추천 결과</h3>
                            </div>

                            {isLoading ? (
                                <div className="flex flex-col items-center justify-center py-8 space-y-3">
                                    <Loader2 className="w-8 h-8 text-brand-green animate-spin" />
                                    <p className="text-sm text-gray-500 font-medium">최적의 메뉴를 찾고 있습니다...</p>
                                </div>
                            ) : (
                                <div className="space-y-6">
                                    {/* 날씨 정보 카드 */}
                                    <div className="bg-gradient-to-r from-brand-green/5 to-brand-yellow/5 p-4 rounded-lg border border-brand-green/10 flex items-center gap-3">
                                        <div className="text-2xl flex-shrink-0">🌤️</div>
                                        <div>
                                            <p className="text-sm text-gray-800">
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
                                                    <h4 className="font-bold text-gray-800 flex items-center gap-2 text-sm">
                                                        <span className="w-1.5 h-1.5 rounded-full bg-brand-green"></span> 
                                                        대중적인 메뉴 (Standard)
                                                    </h4>
                                                    <div className="grid grid-cols-1 gap-2">
                                                        {recommendations.standard_menu.map((menu, idx) => (
                                                            <div key={idx} className="bg-gray-50 p-3 rounded-lg border border-gray-100">
                                                                <h5 className="font-bold text-brand-green text-sm mb-1">{menu.name}</h5>
                                                                <p className="text-xs text-gray-600 mb-2">{menu.description}</p>
                                                                <div className="text-[11px] text-gray-500 bg-white p-2 rounded border border-gray-100 flex items-start gap-1">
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
                                                    <h4 className="font-bold text-gray-800 flex items-center gap-2 text-sm">
                                                        <span className="w-1.5 h-1.5 rounded-full bg-brand-yellow"></span> 
                                                        참신한 메뉴 (Trendy)
                                                    </h4>
                                                    <div className="grid grid-cols-1 gap-2">
                                                        {recommendations.trendy_menu.map((menu, idx) => (
                                                            <div key={idx} className="bg-[#fffdf2] p-3 rounded-lg border border-brand-yellow/20">
                                                                <h5 className="font-bold text-brand-yellow text-sm mb-1">{menu.name}</h5>
                                                                <p className="text-xs text-gray-600 mb-2">{menu.description}</p>
                                                                <div className="text-[11px] text-gray-500 bg-white p-2 rounded border border-gray-100 flex items-start gap-1">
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
                                    <div className="pt-4 border-t border-gray-100 mt-4">
                                        <h4 className="text-sm font-bold text-gray-800 mb-3">
                                            최종 선택 메뉴
                                        </h4>
                                        <div className="flex gap-2">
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
                                                className="bg-gray-800 hover:bg-gray-700 text-white w-20 h-[42px] rounded-lg shrink-0 flex items-center justify-center"
                                            >
                                                {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : "확정"}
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

