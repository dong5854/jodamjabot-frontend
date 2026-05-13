"use client";

import { MenuRecTaskForm } from "./forms/MenuRecTaskForm";
import { RestSearchTaskForm } from "./forms/RestSearchTaskForm";
import { NoticeSentTaskForm } from "./forms/NoticeSentTaskForm";
import { ScheduleVoteForm } from "./forms/ScheduleVoteForm";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Clock, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";

export function TaskView({ post, isAdminMode, onDelete }) {
    const status = post.status;

    switch (status) {
        case "MENU_REC":
            return <MenuRecTaskForm post={post} isAdminMode={isAdminMode} onDelete={onDelete} />;
        case "REST_SEARCH":
            return <RestSearchTaskForm post={post} isAdminMode={isAdminMode} onDelete={onDelete} />;
        case "NOTICE_SENT":
            return <NoticeSentTaskForm post={post} isAdminMode={isAdminMode} onDelete={onDelete} />;
        case "DATE_VOTING":
            if (post.vote) {
                return (
                    <ScheduleVoteForm 
                        post={post.vote} 
                        isAdminMode={isAdminMode} 
                        onDelete={onDelete} 
                    />
                );
            }
            // Fallthrough to default if no vote data
        default:
            // Fallback for unhandled statuses
            return (
                <Card className="h-full w-full flex flex-col relative border-0 ring-0 shadow-none bg-transparent rounded-none overflow-hidden">
                    <CardHeader className="bg-gray-50/50 pb-4 border-b border-gray-100">
                        <div className="flex items-center justify-between mb-2">
                            <span className={cn(
                                "text-xs font-bold px-2.5 py-1 rounded-md",
                                status === "DATE_VOTING"
                                    ? "bg-brand-green/10 text-brand-green" 
                                    : "bg-gray-100 text-gray-500"
                            )}>
                                {status === "DATE_VOTING" ? "일정 투표 대기" : "진행 대기"}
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
                        <div className="text-center py-6 text-sm text-gray-500">
                            {status === "DATE_VOTING"
                                ? "투표 데이터를 불러오는 중이거나 아직 생성되지 않았습니다." 
                                : "현재 단계에서는 필요한 액션이 없습니다."}
                        </div>
                    </CardContent>
                </Card>
            );
    }
}
