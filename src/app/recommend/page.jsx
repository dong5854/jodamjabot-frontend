"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { apiClient } from "@/lib/apiClient";
import { Button } from "@/components/ui/button";
import { FormInput } from "@/components/common/FormControls";
import { Loader2, Plus, Minus, Send, Check, Search, RotateCcw, Calendar, MapPin, Utensils, ExternalLink, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";

export default function RecommendPage() {
  const router = useRouter();
  
  // States for Input Step
  const [eventId, setEventId] = useState("");
  const [menu, setMenu] = useState("");
  const [locations, setLocations] = useState([""]);
  
  // UI States
  const [step, setStep] = useState("INPUT"); // INPUT, REVIEW
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  
  // Review Step States
  const [recommendations, setRecommendations] = useState([]);
  const [selectedItems, setSelectedItems] = useState([]);
  const [eventInfo, setEventInfo] = useState(null);
  const [manualName, setManualName] = useState("");
  const [isSearchingManual, setIsSearchingManual] = useState(false);
  const [showManualForm, setShowManualForm] = useState(false);
  const [tempManualItem, setTempManualItem] = useState(null);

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

  const handleRecommendSubmit = async (e) => {
    e?.preventDefault();
    setError("");

    if (!eventId || !menu || locations.some((loc) => !loc.trim())) {
      setError("모든 필드를 입력해주세요.");
      return;
    }

    setIsLoading(true);
    try {
      // 1. Fetch Event Info for the review card
      const eventRes = await apiClient.get(`/api/v1/events/${eventId}`);
      if (eventRes.ok) {
        const eventData = await eventRes.json();
        setEventInfo(eventData.data);
      }

      // 2. Fetch Recommendations
      const payload = {
        event_id: parseInt(eventId, 10),
        menu: menu.trim(),
        locations: locations.map((loc) => loc.trim()),
      };

      const res = await apiClient.post("/api/v1/restaurant/recommend", payload);
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.detail || errorData.message || "추천 요청에 실패했습니다.");
      }

      const data = await res.json();
      setRecommendations(data.data.recommendations);
      setSelectedItems(data.data.recommendations); // Default select all
      setStep("REVIEW");
    } catch (err) {
      setError(err.message || "오류가 발생했습니다. 다시 시도해주세요.");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleSelection = (item) => {
    const isSelected = selectedItems.some(s => s.restaurant_name === item.restaurant_name);
    if (isSelected) {
      setSelectedItems(selectedItems.filter(s => s.restaurant_name !== item.restaurant_name));
    } else {
      setSelectedItems([...selectedItems, item]);
    }
  };

  const handleManualAdd = async () => {
    if (!manualName.trim()) return;
    
    setIsSearchingManual(true);
    setError("");
    try {
      const res = await apiClient.post("/api/v1/restaurant/search", {
        name: manualName.trim(),
        location: locations[0] || "" // Use the first location as hint
      });
      
      if (!res.ok) throw new Error("식당 검색에 실패했습니다.");
      
      const data = await res.json();
      const newItem = data.data;
      
      // Check if search found a real result
      if (newItem.description.includes("검색 결과가 없습니다")) {
        setTempManualItem({
          restaurant_name: manualName.trim(),
          location: locations[0] || "",
          description: "",
          link: ""
        });
        setShowManualForm(true);
      } else {
        // Check if already in recommendations
        if (recommendations.some(r => r.restaurant_name === newItem.restaurant_name)) {
          setError("이미 리스트에 존재하는 식당입니다.");
        } else {
          setRecommendations([...recommendations, newItem]);
          setSelectedItems([...selectedItems, newItem]);
          setManualName("");
        }
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSearchingManual(false);
    }
  };

  const handleSaveManualItem = () => {
    if (!tempManualItem.restaurant_name || !tempManualItem.location || !tempManualItem.description) {
      setError("식당 이름, 위치, 추천 사유를 입력해주세요.");
      return;
    }

    if (recommendations.some(r => r.restaurant_name === tempManualItem.restaurant_name)) {
      setError("이미 리스트에 존재하는 식당입니다.");
    } else {
      setRecommendations([...recommendations, tempManualItem]);
      setSelectedItems([...selectedItems, tempManualItem]);
      setManualName("");
      setShowManualForm(false);
      setTempManualItem(null);
      setError("");
    }
  };

  const handleRemoveRecommendation = (name) => {
    setRecommendations(recommendations.filter(r => r.restaurant_name !== name));
    setSelectedItems(selectedItems.filter(s => s.restaurant_name !== name));
  };

  const handleFinalConfirm = async () => {
    if (selectedItems.length === 0) {
      setError("최소 한 개의 식당을 선택해주세요.");
      return;
    }

    setIsLoading(true);
    try {
      const res = await apiClient.post("/api/v1/restaurant/confirm", {
        event_id: parseInt(eventId, 10),
        selected_items: selectedItems
      });

      if (!res.ok) throw new Error("투표 생성에 실패했습니다.");
      
      const data = await res.json();
      router.push(`/vote/${data.data.vote_id}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  if (step === "REVIEW") {
    return (
      <main className="flex-grow flex flex-col h-full bg-gray-50 overflow-y-auto pb-24">
        <div className="w-full max-w-3xl mx-auto px-4 pt-8">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-2xl font-bold text-gray-800">추천 결과 검토</h1>
            <Button 
              variant="outline" 
              onClick={() => setStep("INPUT")}
              className="flex items-center gap-2 border-gray-200 text-gray-600 hover:bg-gray-100"
            >
              <RotateCcw className="w-4 h-4" />
              재검색
            </Button>
          </div>

          {/* Event Info Card */}
          {eventInfo && (
            <div className="w-full bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden mb-8">
              <div className="bg-gradient-to-r from-brand-green/10 to-brand-yellow/10 px-6 py-4 border-b border-gray-50">
                <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                  {eventInfo.event_name}
                </h2>
              </div>
              <div className="p-6">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-sm text-gray-600">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-brand-green/10 flex items-center justify-center flex-shrink-0 text-brand-green">
                      <Calendar className="w-4 h-4" />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-xs text-gray-400">일시</span>
                      <span className="font-medium text-gray-900 leading-tight mt-0.5">
                        {eventInfo.final_date || `${eventInfo.target_month}월`} {eventInfo.meal_type === "LUNCH" ? "점심" : "저녁"}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center flex-shrink-0 text-blue-500">
                      <MapPin className="w-4 h-4" />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-xs text-gray-400">희망 지역</span>
                      <span className="font-medium text-gray-900 leading-tight mt-0.5">{locations.join(", ")}</span>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-orange-50 flex items-center justify-center flex-shrink-0 text-orange-500">
                      <Utensils className="w-4 h-4" />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-xs text-gray-400">선택 메뉴</span>
                      <span className="font-medium text-gray-900 leading-tight mt-0.5">{menu}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {error && (
            <div className="mb-6 px-4 py-3 rounded-xl bg-red-50 border border-red-100 text-sm text-red-600 flex items-start gap-2">
              <span className="mt-0.5 shrink-0">⚠️</span>
              <span>{error}</span>
            </div>
          )}

          {/* Recommendations List */}
          <div className="space-y-4 mb-8">
            <h3 className="text-lg font-semibold text-gray-700 ml-1">투표 후보 선택 ({selectedItems.length}/{recommendations.length})</h3>
            <div className="grid grid-cols-1 gap-4">
              {recommendations.map((item, idx) => {
                const isSelected = selectedItems.some(s => s.restaurant_name === item.restaurant_name);
                return (
                  <div 
                    key={idx}
                    className={cn(
                      "flex items-center gap-4 p-4 rounded-2xl border transition-all cursor-pointer group",
                      isSelected 
                        ? "bg-white border-brand-green shadow-md ring-1 ring-brand-green/20" 
                        : "bg-white border-gray-100 hover:border-gray-200"
                    )}
                    onClick={() => toggleSelection(item)}
                  >
                    <div className={cn(
                      "w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-colors",
                      isSelected ? "bg-brand-green border-brand-green" : "border-gray-300 bg-white"
                    )}>
                      {isSelected && <Check className="w-4 h-4 text-white" />}
                    </div>
                    <div className="flex-grow min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-gray-800 truncate">{item.restaurant_name}</span>
                        {item.link && (
                          <a 
                            href={item.link} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="text-gray-400 hover:text-brand-green transition-colors"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        )}
                      </div>
                      <p className="text-xs text-gray-500 truncate mt-0.5">{item.location}</p>
                      <p className="text-sm text-gray-600 mt-1 line-clamp-2">{item.description}</p>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-red-500 hover:bg-red-50 transition-all flex-shrink-0"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleRemoveRecommendation(item.restaurant_name);
                      }}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Manual Add Section */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 mb-8">
            <h3 className="text-base font-semibold text-gray-700 mb-4">직접 식당 추가하기</h3>
            
            {!showManualForm ? (
              <div className="flex gap-2">
                <div className="flex-grow">
                  <FormInput
                    placeholder="추가할 식당 이름을 입력하세요"
                    value={manualName}
                    onChange={(e) => setManualName(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleManualAdd()}
                    disabled={isSearchingManual}
                    className="mb-0"
                  />
                </div>
                <Button 
                  onClick={handleManualAdd}
                  disabled={isSearchingManual || !manualName.trim()}
                  className="h-[46px] px-6 bg-gray-800 hover:bg-gray-700 text-white flex items-center gap-2"
                >
                  {isSearchingManual ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                  추가
                </Button>
              </div>
            ) : (
              <div className="space-y-4 animate-in fade-in slide-in-from-top-2 duration-300">
                <div className="p-4 rounded-xl bg-amber-50 border border-amber-100 text-sm text-amber-700 mb-2">
                  검색 결과가 없습니다. 식당 정보를 직접 입력해 주세요.
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormInput
                    label="식당 이름"
                    value={tempManualItem.restaurant_name}
                    onChange={(e) => setTempManualItem({...tempManualItem, restaurant_name: e.target.value})}
                    placeholder="예: 맛있는 고기집"
                  />
                  <FormInput
                    label="상세 위치"
                    value={tempManualItem.location}
                    onChange={(e) => setTempManualItem({...tempManualItem, location: e.target.value})}
                    placeholder="예: 서울 강남구 테헤란로 123"
                  />
                </div>
                <FormInput
                  label="추천 사유 (투표 화면에 표시됩니다)"
                  value={tempManualItem.description}
                  onChange={(e) => setTempManualItem({...tempManualItem, description: e.target.value})}
                  placeholder="예: 고기가 신선하고 룸이 있어서 단체 회식에 좋아요."
                />
                <FormInput
                  label="상세 정보 링크 (네이버 플레이스 등 - 선택)"
                  value={tempManualItem.link}
                  onChange={(e) => setTempManualItem({...tempManualItem, link: e.target.value})}
                  placeholder="예: https://naver.me/xxx"
                />
                <div className="flex gap-2 pt-2">
                  <Button 
                    variant="outline" 
                    className="flex-1 !h-[46px] border-gray-200 text-gray-500"
                    onClick={() => {
                      setShowManualForm(false);
                      setTempManualItem(null);
                      setManualName("");
                    }}
                  >
                    취소
                  </Button>
                  <Button 
                    className="flex-1 !h-[46px] bg-brand-green hover:bg-brand-green/90 text-white"
                    onClick={handleSaveManualItem}
                  >
                    리스트에 추가
                  </Button>
                </div>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex gap-4 sticky bottom-8 left-0 w-full z-20">
            <Button
              onClick={handleFinalConfirm}
              disabled={isLoading || selectedItems.length === 0}
              className={cn(
                "flex-grow !h-[56px] rounded-2xl font-bold text-lg text-white shadow-lg",
                "bg-gradient-to-r from-brand-green to-emerald-500 hover:from-brand-green/90 hover:to-emerald-500/90",
                "transition-all active:scale-[0.98] disabled:opacity-50"
              )}
            >
              {isLoading ? <Loader2 className="w-6 h-6 animate-spin mr-2" /> : "투표 생성하기"}
            </Button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="flex-grow flex flex-col h-full bg-gray-50">
      
      {/* 상단 인삿말 영역 */}
      <div className="flex-grow flex flex-col items-center justify-center p-4">
        <div className="text-center w-full max-w-2xl px-4">
          <h1 className="text-2xl md:text-3xl font-bold text-gray-700">
            안녕하세요, <span className="bg-gradient-to-r from-brand-green to-brand-yellow bg-clip-text text-transparent font-extrabold">조직문화담당자</span> 여러분!
          </h1>
          <p className="text-gray-500 mt-2">
            조담자가 확정한 메뉴와 지역을 알려주시면 맛집을 추천해 드립니다.
          </p>
        </div>
      </div>

      {/* 하단 입력 폼 영역 */}
      <div className="flex flex-col flex-shrink-0 relative z-10 w-full">
        {/* 플로팅 전송 버튼 (FAB) */}
        <div className="absolute top-0 left-0 w-full flex justify-center z-30 pointer-events-none">
          <div className="max-w-2xl w-full relative">
            <button
              onClick={handleRecommendSubmit}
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

            <form onSubmit={handleRecommendSubmit} className="space-y-4">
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
                          placeholder="예: 판교역/정자역/서현역/삼평동/백현동/정자동"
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
              
              <button type="submit" className="hidden">Submit</button>
            </form>

          </div>
        </div>
      </div>

    </main>
  );
}
