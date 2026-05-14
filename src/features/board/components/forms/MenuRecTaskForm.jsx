"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, Send, Clock, Trash2, Utensils, PauseCircle, Wand2 } from "lucide-react";
import { FormInput, FormSelect } from "@/components/common/FormControls";
import { cn } from "@/lib/utils";
import { WorkflowDebugMonitor } from "@/components/debug/WorkflowDebugMonitor";
import { STAGE_MAP } from "@/context/EventContext";

export function MenuRecTaskForm({ post, isAdminMode, onDelete }) {
    const statusConfig = { text: "메뉴 선택 대기", bg: "bg-orange-100", color: "text-orange-600" };
    
    const [isLoading, setIsLoading] = useState(false);
    const [selectedMenu, setSelectedMenu] = useState("");
    
    const handleSubmit = async () => {
        setIsLoading(true);
        setTimeout(() => {
            setIsLoading(false);
            alert("처리되었습니다!");
        }, 1500);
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
                <CardDescription className="text-sm text-gray-500">
                    관리자 도구 • {post.author}
                </CardDescription>
            </CardHeader>
            
            <CardContent className="pt-5 pb-8 flex-grow relative">
                {isAdminMode && (
                    <WorkflowDebugMonitor 
                        eventId={post.eventId}
                        threadId={post.threadId}
                        status={post.status}
                        nextNode={post.nextNode}
                        stageInfo={STAGE_MAP[post.status] || STAGE_MAP.PENDING}
                    />
                )}
                <div className="space-y-4">
                    <div className="text-sm text-gray-600 bg-gray-50 p-3 rounded-md mb-4 border border-gray-100">
                        <Utensils className="inline-block w-4 h-4 mr-2 text-orange-500 mb-0.5" />
                        조담자봇이 추천한 카테고리 중 하나를 선택하거나 직접 입력하여 확정해주세요.
                    </div>
                    <FormSelect
                        label="추천 카테고리"
                        name="menu_category"
                        value={selectedMenu}
                        onChange={(e) => setSelectedMenu(e.target.value)}
                        options={[
                            { value: "korean", label: "한식 (고기구이, 찌개류)" },
                            { value: "japanese", label: "일식 (초밥, 이자카야)" },
                            { value: "chinese", label: "중식 (중화요리, 양꼬치)" },
                        ]}
                        placeholder="메뉴 카테고리를 선택하세요"
                    />
                    <FormInput 
                        label="직접 입력 (선택)" 
                        name="manual_menu" 
                        placeholder="예: 돼지갈비"
                    />

                    <div className="flex justify-end mt-6 pt-2">
                        <Button 
                            onClick={handleSubmit} 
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
                                    <span>AI 메뉴 추천받기</span>
                                </>
                            )}
                        </Button>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}
