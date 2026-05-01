"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { apiClient } from "@/lib/apiClient";
import { Button } from "@/components/ui/button";
import { FormInput } from "@/components/common/FormControls";
import { Loader2, Plus, Minus, Send } from "lucide-react";
import { cn } from "@/lib/utils";

export default function RecommendPage() {
  const router = useRouter();
  const [eventId, setEventId] = useState("");
  const [menu, setMenu] = useState("");
  const [locations, setLocations] = useState([""]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleAddLocation = () => {
    if (locations.length < 3) {
      setLocations([...locations, ""]);
    }
  };

  const handleRemoveLocation = (index) => {
    if (locations.length > 1) {
      const newLocations = [...locations];
      newLocations.splice(index, 1);
      setLocations(newLocations);
    }
  };

  const handleLocationChange = (index, value) => {
    const newLocations = [...locations];
    newLocations[index] = value;
    setLocations(newLocations);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!eventId || !menu || locations.some((loc) => !loc.trim())) {
      setError("모든 필드를 입력해주세요.");
      return;
    }

    setIsLoading(true);
    try {
      const payload = {
        event_id: parseInt(eventId, 10),
        menu: menu.trim(),
        locations: locations.map((loc) => loc.trim()),
      };

      // API 호출 (프론트엔드 인터셉터가 토큰 갱신 등을 알아서 처리함)
      const res = await apiClient.post("/api/v1/restaurant/recommend", payload);
      
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.detail || errorData.message || "추천 요청에 실패했습니다.");
      }

      const data = await res.json();
      
      if (data.data?.vote_id) {
        // 투표 페이지로 이동
        router.push(`/vote/${data.data.vote_id}`);
      } else {
        throw new Error("투표 정보가 반환되지 않았습니다.");
      }
    } catch (err) {
      setError(err.message || "오류가 발생했습니다. 다시 시도해주세요.");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="flex-grow flex flex-col h-full bg-gray-50">
      
      {/* 상단 인삿말 영역 (flex-grow로 중앙 정렬) */}
      <div className="flex-grow flex flex-col items-center justify-center p-4">
        <div className="text-center w-full max-w-2xl px-4">
          <h1 className="text-2xl md:text-3xl font-bold text-gray-700 whitespace-nowrap">
            안녕하세요, <span className="bg-gradient-to-r from-brand-green to-brand-yellow bg-clip-text text-transparent font-extrabold">조직문화담당자</span> 여러분!
          </h1>
          <p className="text-gray-500 mt-2">
            조담자가 확정한 메뉴와 지역을 알려주시면 맛집을 추천해 드립니다.
          </p>
        </div>
      </div>

      {/* 하단 입력 폼 영역 (OptionView 스타일 완벽 적용) */}
      <div className="flex flex-col flex-shrink-0 relative z-10 w-full">
        {/* 플로팅 전송 버튼 (FAB) */}
        <div className="absolute top-0 left-0 w-full flex justify-center z-30 pointer-events-none">
          <div className="max-w-2xl w-full relative">
            <button
              onClick={handleSubmit}
              disabled={isLoading}
              className={cn(
                "pointer-events-auto absolute right-4 sm:right-6 -translate-y-1/2 w-14 h-14 rounded-full",
                "bg-gradient-to-r from-brand-green to-brand-yellow flex items-center justify-center",
                "transition-transform shadow-[0_4px_15px_rgba(0,0,0,0.15)]",
                isLoading ? "opacity-50 cursor-not-allowed" : "hover:scale-105 cursor-pointer"
              )}
            >
              {!isLoading && (
                <div className="absolute inset-0 rounded-full bg-brand-yellow animate-gentle-ping"></div>
              )}
              {isLoading ? (
                <Loader2 className="w-6 h-6 text-white relative z-10 animate-spin" />
              ) : (
                <Send className="w-5 h-5 text-white ml-0.5 relative z-10" />
              )}
            </button>
          </div>
        </div>

        {/* 폼 카드 컨테이너 */}
        <div className="bg-white overflow-y-auto shadow-[0_-5px_20px_-15px_rgba(0,0,0,0.1)] w-full pb-8 md:pb-12 pt-8">
          <div className="w-full max-w-2xl mx-auto px-4 md:px-8">
            
            {error && (
              <div className="mb-6 px-4 py-3 rounded-xl bg-red-50 border border-red-100 text-sm text-red-600 flex items-start gap-2">
                <span className="mt-0.5 shrink-0">⚠️</span>
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormInput
                  label="Event ID"
                  name="eventId"
                  placeholder="예: 1"
                  value={eventId}
                  onChange={(e) => setEventId(e.target.value)}
                  disabled={isLoading}
                />

                <FormInput
                  label="확정 메뉴"
                  name="menu"
                  placeholder="예: 삼겹살, 참치회"
                  value={menu}
                  onChange={(e) => setMenu(e.target.value)}
                  disabled={isLoading}
                />
              </div>

              <div className="space-y-1.5 pt-2">
                <label className="block text-xs font-semibold text-gray-500 mb-2 ml-1">
                  후보 지역 / 지하철역 (최대 3개)
                </label>
                
                <div className="space-y-2">
                  {locations.map((loc, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <div className="flex-grow">
                        <FormInput
                          name={`location-${index}`}
                          placeholder="예: 강남역, 역삼동"
                          value={loc}
                          onChange={(e) => handleLocationChange(index, e.target.value)}
                          disabled={isLoading}
                        />
                      </div>
                      {locations.length > 1 && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="text-gray-400 hover:text-red-500 hover:bg-red-50 flex-shrink-0 h-[46px] w-[46px]"
                          onClick={() => handleRemoveLocation(index)}
                          disabled={isLoading}
                        >
                          <Minus className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
                
                {locations.length < 3 && (
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full mt-3 border-dashed text-brand-green border-brand-green/30 hover:bg-brand-green/5 hover:text-brand-green flex items-center gap-2 !h-[42px]"
                    onClick={handleAddLocation}
                    disabled={isLoading}
                  >
                    <Plus className="w-4 h-4" />
                    지역 추가
                  </Button>
                )}
              </div>
              
              {/* 실제 폼 제출은 FAB가 트리거함, 엔터키 제출을 위해 투명한 버튼만 둠 */}
              <button type="submit" className="hidden">Submit</button>
            </form>

          </div>
        </div>
      </div>

    </main>
  );
}
