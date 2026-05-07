"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { Loader2, ArrowRight } from "lucide-react";
import { useMenuRecommend } from "@/features/recommend/hooks/useMenuRecommend";
import { FormInput, FormSelect, COMMON_CLASSES } from "@/components/common/FormControls";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export default function MenuRecommendWorkflowPage() {
  const {
    step, events, selectedEventId, setSelectedEventId,
    date, setDate, mealType, setMealType,
    weatherInfo, recommendations,
    selectedMenu, setSelectedMenu,
    isLoading, error,
    handleSelectEvent, handleConfirmInfo, handleSelectMenu,
  } = useMenuRecommend();

  const eventOptions = events.map(event => ({
    value: event.id.toString(),
    label: event.event_name || event.name || `이벤트 ID: ${event.id} (${event.final_date || event.event_date || event.date})`
  }));

  return (
    <main className="flex-grow flex flex-col h-full bg-gray-50 p-4 md:p-8 overflow-y-auto pb-20">
      <div className="max-w-2xl w-full mx-auto space-y-6">
        
        {/* 상단 안내 영역 */}
        <div className="text-center w-full px-4 py-8">
          <h1 className="text-2xl md:text-3xl font-bold text-gray-800">
            맞춤형 <span className="bg-gradient-to-r from-brand-green to-brand-yellow bg-clip-text text-transparent font-extrabold">회식 메뉴</span> 추천
          </h1>
          <p className="text-gray-500 mt-2 text-sm">
            조담봇이 이벤트와 날씨를 고려해 최적의 메뉴를 찾아드립니다.
          </p>
        </div>

        {error && (
          <div className="px-4 py-3 rounded-xl bg-red-50 border border-red-100 text-sm text-red-600 flex items-center gap-2 animate-in fade-in">
            <span>⚠️</span> {error}
          </div>
        )}

        {/* [1단계: 이벤트 선택] */}
        {step >= 1 && (
          <div className={cn(
            "bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-gray-100 transition-all duration-300",
            step > 1 ? "opacity-60 cursor-not-allowed scale-[0.98]" : "animate-in slide-in-from-bottom-4 shadow-[0_10px_30px_-15px_rgba(0,0,0,0.1)]"
          )}>
            <div className="flex items-center gap-3 mb-6">
              <div className="w-8 h-8 rounded-full bg-brand-green/10 text-brand-green flex items-center justify-center font-bold">1</div>
              <h2 className="text-xl font-bold text-gray-800">이벤트를 선택해 주세요</h2>
            </div>
            
            <div className="space-y-6">
              <FormSelect
                label="예정된 이벤트"
                name="event"
                value={selectedEventId?.toString()}
                onChange={(e) => setSelectedEventId(e.target.value)}
                options={eventOptions}
                placeholder="이벤트를 선택하세요"
                disabled={step > 1 || isLoading}
              />
              
              {step === 1 && (
                <Button
                  onClick={handleSelectEvent}
                  disabled={!selectedEventId}
                  className="w-full bg-gray-800 hover:bg-gray-700 text-white h-[48px] text-base rounded-xl transition-all"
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
            "bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-gray-100 transition-all duration-300",
            step > 2 ? "opacity-60 cursor-not-allowed scale-[0.98]" : "animate-in slide-in-from-bottom-4 shadow-[0_10px_30px_-15px_rgba(0,0,0,0.1)]"
          )}>
            <div className="flex items-center gap-3 mb-2">
              <div className="w-8 h-8 rounded-full bg-brand-green/10 text-brand-green flex items-center justify-center font-bold">2</div>
              <h2 className="text-xl font-bold text-gray-800">회식 일정 확인</h2>
            </div>
            <p className="text-sm text-gray-500 mb-6 pl-11">
              선택하신 이벤트의 날짜와 식사 타입을 확인해 주세요.
            </p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-6 pl-11">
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
              <div className="pl-11">
                <Button
                  onClick={handleConfirmInfo}
                  disabled={isLoading}
                  className="w-full bg-gradient-to-r from-brand-green to-brand-yellow text-white h-[48px] text-base rounded-xl hover:opacity-90 shadow-md transition-all flex items-center justify-center gap-2"
                >
                  {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <ArrowRight className="w-5 h-5" />}
                  메뉴 추천 받기
                </Button>
              </div>
            )}
          </div>
        )}

        {/* [3단계: API 연동 및 결과 표시] */}
        {step === 3 && (
          <div className="bg-white p-6 md:p-8 rounded-2xl shadow-[0_10px_30px_-15px_rgba(0,0,0,0.1)] border border-gray-100 animate-in slide-in-from-bottom-4">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-8 h-8 rounded-full bg-brand-green/10 text-brand-green flex items-center justify-center font-bold">3</div>
              <h2 className="text-xl font-bold text-gray-800">메뉴 추천 결과</h2>
            </div>

            {isLoading ? (
              <div className="flex flex-col items-center justify-center py-16 space-y-4">
                <Loader2 className="w-10 h-10 text-brand-green animate-spin" />
                <p className="text-gray-500 font-medium">조담자가 최적의 메뉴를 찾고 있습니다...</p>
              </div>
            ) : (
              <div className="space-y-8 pl-0 md:pl-11">
                {/* 날씨 정보 카드 */}
                <div className="bg-gradient-to-r from-brand-green/5 to-brand-yellow/5 p-5 rounded-xl border border-brand-green/10 flex items-center gap-4">
                  <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-sm text-xl flex-shrink-0">
                    🌤️
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-gray-500">조담봇의 날씨 브리핑</h3>
                    <p className="text-base text-gray-800 mt-0.5">
                      <span className="font-bold text-brand-green">{date}</span>의 날씨는{" "}
                      <span className="font-bold text-gray-900">{weatherInfo}</span> 입니다.
                    </p>
                  </div>
                </div>

                {recommendations && (
                  <div className="space-y-8">
                    {/* 일반 추천 영역 */}
                    {recommendations.standard_menu && (
                      <div className="space-y-4">
                        <h4 className="font-bold text-gray-800 flex items-center gap-2 text-lg">
                          <span className="w-1.5 h-1.5 rounded-full bg-brand-green"></span> 
                          대중적인 메뉴 (Standard)
                        </h4>
                        <div className="grid grid-cols-1 gap-3">
                          {recommendations.standard_menu.map((menu, idx) => (
                            <div key={idx} className="bg-gray-50 p-4 rounded-xl border border-gray-100 hover:border-brand-green/30 transition-colors">
                              <div className="flex justify-between items-start mb-1">
                                <h5 className="font-bold text-brand-green text-base">{menu.name}</h5>
                              </div>
                              <p className="text-sm text-gray-600 mb-2">{menu.description}</p>
                              <div className="text-xs text-gray-500 bg-white p-2.5 rounded-lg border border-gray-100 flex items-start gap-2">
                                <span className="font-semibold text-gray-700 shrink-0">💡 추천 사유:</span>
                                <span>{menu.reason}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                    
                    {/* 참신한 추천 영역 */}
                    {recommendations.trendy_menu && (
                      <div className="space-y-4 pt-2">
                        <h4 className="font-bold text-gray-800 flex items-center gap-2 text-lg">
                          <span className="w-1.5 h-1.5 rounded-full bg-brand-yellow"></span> 
                          참신한 메뉴 (Trendy)
                        </h4>
                        <div className="grid grid-cols-1 gap-3">
                          {recommendations.trendy_menu.map((menu, idx) => (
                            <div key={idx} className="bg-[#fffdf2] p-4 rounded-xl border border-brand-yellow/20 hover:border-brand-yellow/50 transition-colors">
                              <div className="flex justify-between items-start mb-1">
                                <h5 className="font-bold text-brand-yellow text-base">{menu.name}</h5>
                              </div>
                              <p className="text-sm text-gray-600 mb-2">{menu.description}</p>
                              <div className="text-xs text-gray-500 bg-white p-2.5 rounded-lg border border-gray-100 flex items-start gap-2">
                                <span className="font-semibold text-gray-700 shrink-0">💡 추천 사유:</span>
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
                <div className="pt-6 border-t border-gray-100 mt-8">
                  <h4 className="text-base font-bold text-gray-800 mb-4">
                    최종적으로 어떤 메뉴를 선택하시겠어요?
                  </h4>
                  <div className="flex gap-3">
                    <div className="flex-grow">
                      <FormInput
                        name="selectedMenu"
                        placeholder="메뉴를 입력해 주세요 (예: 삼겹살)"
                        value={selectedMenu}
                        onChange={(e) => setSelectedMenu(e.target.value)}
                        disabled={isLoading}
                      />
                    </div>
                    <Button
                      onClick={handleSelectMenu}
                      disabled={isLoading || !selectedMenu.trim()}
                      className="bg-gray-800 hover:bg-gray-700 text-white w-24 h-[46px] rounded-lg shrink-0 flex items-center justify-center"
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
    </main>
  );
}
