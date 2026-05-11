"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, Send, Clock, Trash2, Mail } from "lucide-react";
import { cn } from "@/lib/utils";

export function NoticeSentTaskForm({ post, isAdminMode, onDelete }) {
    const statusConfig = { text: "공지 발송 대기", bg: "bg-purple-100", color: "text-purple-600" };
    
    const [isLoading, setIsLoading] = useState(false);
    
    const handleSubmit = async () => {
        setIsLoading(true);
        setTimeout(() => {
            setIsLoading(false);
            alert("처리되었습니다!");
        }, 1500);
    };

    if (!isAdminMode) return null;

    return (
        <Card className="overflow-hidden border-0 h-full w-full rounded-[10px] bg-white flex flex-col relative">
            <CardHeader className="bg-gray-50/50 pb-4 border-b border-gray-100">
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
                <CardTitle className="text-lg leading-snug font-bold text-gray-800">{post.title || "행사 진행 확인"}</CardTitle>
                <CardDescription className="text-sm text-gray-500">
                    관리자 도구 • {post.author}
                </CardDescription>
            </CardHeader>
            
            <CardContent className="pt-5 pb-8 flex-grow relative">
                <div className="space-y-4">
                    <div className="text-sm text-gray-600 bg-gray-50 p-3 rounded-md mb-4 border border-gray-100">
                        <Mail className="inline-block w-4 h-4 mr-2 text-purple-500 mb-0.5" />
                        최종 결정된 식사 일정을 공지합니다. 내용을 확인하고 발송을 완료하세요.
                    </div>
                </div>
            </CardContent>

            <div className="absolute bottom-5 right-5 z-10">
                <button
                    onClick={handleSubmit}
                    disabled={isLoading}
                    className={cn(
                        "relative w-12 h-12 rounded-full",
                        "bg-gradient-to-r from-brand-green to-brand-yellow flex items-center justify-center",
                        "transition-transform shadow-lg",
                        isLoading ? "opacity-50 cursor-not-allowed" : "hover:scale-105 cursor-pointer"
                    )}
                >
                    {!isLoading && (
                        <div className="absolute inset-0 rounded-full bg-brand-yellow animate-gentle-ping"></div>
                    )}
                    {isLoading ? (
                        <Loader2 className="w-5 h-5 text-white relative z-10 animate-spin" />
                    ) : (
                        <Send className="w-4 h-4 text-white ml-0.5 relative z-10" />
                    )}
                </button>
            </div>
        </Card>
    );
}
