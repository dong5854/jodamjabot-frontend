"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
    Loader2, Send, Clock, Trash2, MapPin, Check, ExternalLink, 
    Plus, Minus, RotateCcw, Utensils, PauseCircle, Wand2
} from "lucide-react";
import { apiClient } from "@/lib/apiClient";
import { FormInput } from "@/components/common/FormControls";
import { cn } from "@/lib/utils";
import { WorkflowDebugMonitor } from "@/components/debug/WorkflowDebugMonitor";
import { STAGE_MAP } from "@/context/EventContext";

export function RestSearchTaskForm({ post, isAdminMode, onDelete }) {
    const statusConfig = { text: "식당 후보 선택 대기", bg: "bg-blue-100", color: "text-blue-600" };
    
    // Derived state - 고정된 이벤트 ID 추출
    const eventIdFromPost = post.id.split('_')[1];

    // Form States
    const [menu, setMenu] = useState("");
    const [locations, setLocations] = useState([""]);
    const [step, setStep] = useState("INPUT"); // INPUT, REVIEW
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState("");
    
    // Review States
    const [recommendations, setRecommendations] = useState([]);
    const [selectedItems, setSelectedItems] = useState([]);
    const [manualName, setManualName] = useState("");
    const [isSearchingManual, setIsSearchingManual] = useState(false);
    const [showManualForm, setShowManualForm] = useState(false);
    const [tempManualItem, setTempManualItem] = useState(null);

    // Initial load - 이벤트 정보 조회 및 메뉴/지역 자동 채우기
    useEffect(() => {
        const fetchEventInfo = async () => {
            try {
                const res = await apiClient.get(`/api/v1/events/${eventIdFromPost}`);
                if (res.ok) {
                    const data = await res.json();
                    const event = data.data;
                    // 이전 단계에서 확정된 메뉴가 있으면 채움
                    if (event.final_menu) setMenu(event.final_menu);
                    // 컨텍스트에 저장된 희망 지역 정보가 있으면 채움
                    if (event.context?.locations && Array.isArray(event.context.locations)) {
                        setLocations(event.context.locations);
                    } else if (event.context?.location) {
                        setLocations([event.context.location]);
                    }
                }
            } catch (err) {
                console.error("Failed to fetch event info:", err);
            }
        };
        fetchEventInfo();
    }, [eventIdFromPost]);

    const handleAddLocation = () => {
        if (locations.length < 3) setLocations([...locations, ""]);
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

    const handleRecommendSubmit = async () => {
        setError("");
        if (!menu || locations.some(loc => !loc.trim())) {
            setError("메뉴와 지역을 모두 입력해주세요.");
            return;
        }

        setIsLoading(true);
        try {
            const payload = {
                event_id: parseInt(eventIdFromPost, 10),
                menu: menu.trim(),
                locations: locations.map(loc => loc.trim()),
            };

            const res = await apiClient.post("/api/v1/restaurant/recommend", payload);
            if (!res.ok) {
                let errorMessage = "추천 요청에 실패했습니다.";
                try {
                    const contentType = res.headers.get("content-type");
                    if (contentType && contentType.includes("application/json")) {
                        const errorData = await res.json();
                        errorMessage = errorData.detail || errorData.message || errorMessage;
                    } else {
                        errorMessage = `서버 내부 오류가 발생했습니다. (Status: ${res.status})`;
                    }
                } catch (e) {
                    errorMessage = `응답을 처리하는 중 오류가 발생했습니다.`;
                }
                throw new Error(errorMessage);
            }

            const data = await res.json();
            setRecommendations(data.data.recommendations);
            setSelectedItems(data.data.recommendations); // 기본으로 전체 선택
            setStep("REVIEW");
        } catch (err) {
            setError(err.message);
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
                location: locations[0] || ""
            });
            
            // 429/500 에러 시 HTML이 반환되는 경우를 대비해 JSON 여부 확인
            const contentType = res.headers.get("content-type");
            if (!res.ok || !contentType || !contentType.includes("application/json")) {
                const errorData = (contentType && contentType.includes("application/json")) ? await res.json() : null;
                throw new Error(errorData?.message || "식당 검색에 실패했습니다. (할당량 초과 혹은 서버 오류)");
            }
            
            const data = await res.json();
            const newItem = data.data;
            
            if (newItem.description.includes("검색 결과가 없습니다")) {
                setTempManualItem({
                    restaurant_name: manualName.trim(),
                    location: locations[0] || "",
                    description: "",
                    link: ""
                });
                setShowManualForm(true);
            } else {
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
        setRecommendations([...recommendations, tempManualItem]);
        setSelectedItems([...selectedItems, tempManualItem]);
        setManualName("");
        setShowManualForm(false);
        setTempManualItem(null);
        setError("");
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
                event_id: parseInt(eventIdFromPost, 10),
                selected_items: selectedItems
            });

            const contentType = res.headers.get("content-type");
            if (!res.ok || !contentType || !contentType.includes("application/json")) {
                const errorData = (contentType && contentType.includes("application/json")) ? await res.json() : null;
                throw new Error(errorData?.message || "투표 생성에 실패했습니다. (할당량 초과 혹은 서버 오류)");
            }
            
            alert("투표가 생성되었습니다! 보드에서 확인해주세요.");
            window.location.reload(); 
        } catch (err) {
            setError(err.message);
        } finally {
            setIsLoading(false);
        }
    };

    if (!isAdminMode) return null;

    return (
        <Card className="h-full w-full ] flex flex-col relative border-0 ring-0 shadow-none bg-transparent rounded-none overflow-hidden">
            <CardHeader className="bg-gray-50/50 pb-4 border-b border-gray-100">
                <div className="flex items-center justify-between mb-2">
                    <span className={cn("text-xs font-bold px-2.5 py-1 rounded-md flex items-center", statusConfig.bg, statusConfig.color)}>
                        <PauseCircle className="w-3.5 h-3.5 mr-1" />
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
                <CardTitle className="text-lg leading-snug font-bold text-gray-800">{post.title || "행사 진행 확인"}</CardTitle>
                <CardDescription className="text-sm text-gray-500 flex items-center gap-1">
                    <MapPin className="w-3 h-3" /> 관리자 도구 • Event ID: <span className="font-semibold text-gray-700">{eventIdFromPost}</span>
                </CardDescription>
            </CardHeader>
            
            <CardContent className="pt-5 pb-8 flex-grow overflow-y-auto max-h-[550px] custom-scrollbar">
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
                    <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-100 text-xs text-red-600 flex items-start gap-2 animate-in fade-in slide-in-from-top-1">
                        <span className="mt-0.5">⚠️</span>
                        <span>{error}</span>
                    </div>
                )}

                {step === "INPUT" ? (
                    <div className="space-y-4 animate-in fade-in duration-300">
                        <div className="text-[13px] leading-relaxed text-gray-600 bg-blue-50/50 p-4 rounded-xl mb-4 border border-blue-100/50">
                            <Utensils className="inline-block w-4 h-4 mr-2 text-blue-500 mb-0.5" />
                            확정된 메뉴를 확인하고 희망 지역을 입력하면 조담자봇이 맛집을 추천해 드립니다.
                        </div>
                        
                        <div className="space-y-4">
                            <FormInput
                                label="확정 메뉴"
                                placeholder="예: 삼겹살, 참치회, 이자카야 등"
                                value={menu}
                                onChange={(e) => setMenu(e.target.value)}
                                disabled={true}
                            />

                            <div className="space-y-2.5">
                                <label className="block text-xs font-bold text-gray-700 mb-1 ml-1">
                                    후보 지역 / 지하철역 <span className="text-gray-400 font-normal">(최대 3개)</span>
                                </label>
                                {locations.map((loc, index) => (
                                    <div key={index} className="flex items-center gap-2 group">
                                        <div className="flex-grow">
                                            <FormInput
                                                placeholder="예: 판교역, 정자역"
                                                value={loc}
                                                onChange={(e) => handleLocationChange(index, e.target.value)}
                                                disabled={isLoading}
                                                className="mb-0"
                                            />
                                        </div>
                                        {locations.length > 1 && (
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-10 w-10 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-xl flex-shrink-0"
                                                onClick={() => handleRemoveLocation(index)}
                                                disabled={isLoading}
                                            >
                                                <Minus className="w-4 h-4" />
                                            </Button>
                                        )}
                                    </div>
                                ))}
                                {locations.length < 3 && (
                                    <Button
                                        variant="outline"
                                        className="w-full border-dashed text-brand-green border-brand-green/30 hover:bg-brand-green/5 h-10 rounded-xl"
                                        onClick={handleAddLocation}
                                        disabled={isLoading}
                                    >
                                        <Plus className="w-3.5 h-3.5 mr-2" />
                                        지역 추가
                                    </Button>
                                )}
                            </div>
                            
                            <div className="flex justify-end mt-6 pt-2">
                                <Button 
                                    onClick={handleRecommendSubmit}
                                    disabled={isLoading}
                                    className="bg-gradient-to-r from-brand-green to-brand-yellow hover:opacity-90 text-white border-0 w-full sm:w-auto min-w-[160px] h-auto py-2.5 px-4 shadow-md text-sm font-bold transition-opacity"
                                >
                                    {isLoading ? (
                                        <div className="flex items-center justify-center w-full">
                                            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                        </div>
                                    ) : (
                                        <>
                                            <Wand2 className="w-4 h-4 mr-2" />
                                            <span>AI 식당 추천받기</span>
                                        </>
                                    )}
                                </Button>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
                        <div className="flex items-center justify-between mb-2">
                            <h3 className="text-[14px] font-bold text-gray-800 ml-1">
                                투표 후보 선택 <span className="text-brand-green ml-1">{selectedItems.length}/{recommendations.length}</span>
                            </h3>
                            <Button 
                                variant="ghost" 
                                size="sm" 
                                onClick={() => setStep("INPUT")}
                                className="h-8 text-xs text-gray-500 hover:text-brand-green rounded-lg px-2"
                            >
                                <RotateCcw className="w-3.5 h-3.5 mr-1.5" />
                                다시 입력
                            </Button>
                        </div>
                        
                        <div className="space-y-2.5">
                            {recommendations.map((item, idx) => {
                                const isSelected = selectedItems.some(s => s.restaurant_name === item.restaurant_name);
                                return (
                                    <div 
                                        key={idx}
                                        onClick={() => toggleSelection(item)}
                                        className={cn(
                                            "p-3.5 rounded-2xl border transition-all cursor-pointer flex items-start gap-3.5 group relative",
                                            isSelected 
                                                ? "bg-white border-brand-green shadow-md ring-1 ring-brand-green/10" 
                                                : "bg-white border-gray-100 hover:border-gray-200"
                                        )}
                                    >
                                        <div className={cn(
                                            "w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 mt-0.5 transition-colors",
                                            isSelected ? "bg-brand-green border-brand-green" : "border-gray-300 bg-white"
                                        )}>
                                            {isSelected && <Check className="w-4 h-4 text-white" />}
                                        </div>
                                        <div className="flex-grow min-w-0 pr-6">
                                            <div className="flex items-center gap-1.5 mb-0.5">
                                                <span className="font-bold text-[14px] text-gray-900 truncate">{item.restaurant_name}</span>
                                                {item.link && (
                                                    <a 
                                                        href={item.link} 
                                                        target="_blank" 
                                                        rel="noopener noreferrer" 
                                                        onClick={e => e.stopPropagation()}
                                                        className="text-gray-400 hover:text-brand-green transition-colors"
                                                    >
                                                        <ExternalLink className="w-3.5 h-3.5" />
                                                    </a>
                                                )}
                                            </div>
                                            <p className="text-[11px] text-gray-500 font-medium truncate mb-1">{item.location}</p>
                                            <p className="text-xs text-gray-600 leading-relaxed line-clamp-2">{item.description}</p>
                                        </div>
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="h-7 w-7 text-gray-300 hover:text-red-500 hover:bg-red-50 absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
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

                        {/* 직접 추가 섹션 */}
                        <div className="pt-2">
                            {!showManualForm ? (
                                <div className="flex gap-2">
                                    <FormInput
                                        placeholder="리스트에 없는 식당 직접 추가"
                                        value={manualName}
                                        onChange={(e) => setManualName(e.target.value)}
                                        onKeyDown={e => e.key === 'Enter' && handleManualAdd()}
                                        className="mb-0 flex-grow h-10 text-[13px] rounded-xl"
                                    />
                                    <Button 
                                        onClick={handleManualAdd}
                                        disabled={isSearchingManual || !manualName.trim()}
                                        className="h-10 px-4 bg-gray-900 hover:bg-black text-white text-xs rounded-xl flex-shrink-0"
                                    >
                                        {isSearchingManual ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                                    </Button>
                                </div>
                            ) : (
                                <div className="p-4 bg-amber-50/50 rounded-2xl border border-amber-100 space-y-3 animate-in slide-in-from-top-2">
                                    <p className="text-[12px] text-amber-700 font-bold flex items-center gap-1.5">
                                        <span className="text-lg">💡</span> 검색 결과가 없어 직접 정보를 입력합니다.
                                    </p>
                                    <div className="grid grid-cols-2 gap-2">
                                        <FormInput
                                            label="식당 이름"
                                            value={tempManualItem.restaurant_name}
                                            onChange={e => setTempManualItem({...tempManualItem, restaurant_name: e.target.value})}
                                            className="h-9 text-xs mb-0 rounded-lg"
                                        />
                                        <FormInput
                                            label="상세 위치"
                                            value={tempManualItem.location}
                                            onChange={e => setTempManualItem({...tempManualItem, location: e.target.value})}
                                            className="h-9 text-xs mb-0 rounded-lg"
                                        />
                                    </div>
                                    <FormInput
                                        label="추천 사유 (투표 시 노출)"
                                        value={tempManualItem.description}
                                        onChange={e => setTempManualItem({...tempManualItem, description: e.target.value})}
                                        className="h-9 text-xs mb-0 rounded-lg"
                                    />
                                    <div className="flex gap-2 pt-1">
                                        <Button variant="outline" size="sm" className="flex-1 h-9 text-xs rounded-xl" onClick={() => setShowManualForm(false)}>취소</Button>
                                        <Button size="sm" className="flex-1 h-9 text-xs bg-brand-green hover:bg-brand-green/90 text-white rounded-xl" onClick={handleSaveManualItem}>리스트에 추가</Button>
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="flex justify-end mt-6 pt-2">
                            <Button 
                                onClick={handleFinalConfirm}
                                disabled={isLoading || selectedItems.length === 0}
                                className="bg-gradient-to-r from-brand-green to-brand-yellow hover:opacity-90 text-white border-0 w-full sm:w-auto min-w-[160px] h-auto py-2.5 px-4 shadow-md text-sm font-bold transition-opacity"
                            >
                                {isLoading ? (
                                    <div className="flex items-center justify-center w-full">
                                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                    </div>
                                ) : (
                                    <>
                                        <Check className="w-4 h-4 mr-2" />
                                        <span>선택 완료 및 투표 생성</span>
                                    </>
                                )}
                            </Button>
                        </div>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
