"use client";

import { MenuRecTaskForm } from "./forms/MenuRecTaskForm";
import { RestSearchTaskForm } from "./forms/RestSearchTaskForm";
import { NoticeSentTaskForm } from "./forms/NoticeSentTaskForm";
import { ScheduleVoteForm } from "./forms/ScheduleVoteForm";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Clock, Trash2, Megaphone, Wand2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";

export function TaskView({ post, isAdminMode, onDelete }) {
    const router = useRouter();
    const status = post.status;

    switch (status) {
        case "MENU_REC":
            return <MenuRecTaskForm post={post} isAdminMode={isAdminMode} onDelete={onDelete} />;
        case "REST_SEARCH":
            return <RestSearchTaskForm post={post} isAdminMode={isAdminMode} onDelete={onDelete} />;
        case "NOTICE_SENT": {
            const hasNotices = !!post.is_notice_generated || !!(post.polite_content || post.polite_comment || post.cheerful_content || post.cheerful_comment || post.funny_content || post.funny_comment);
            if (hasNotices) {
                return <NoticeSentTaskForm post={post} isAdminMode={isAdminMode} onDelete={onDelete} />;
            } else {
                return (
                    <Card className="h-full w-full flex flex-col relative border-0 ring-0 shadow-none bg-transparent rounded-none overflow-hidden">
                        <CardHeader className="bg-gray-50/50 pb-4 border-b border-gray-100">
                            <div className="flex items-center justify-between mb-2">
                                <span className={cn("text-xs font-bold px-2.5 py-1 rounded-md bg-brand-green/10 text-brand-green")}>
                                    공지 대기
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
                            <CardTitle className="text-lg leading-snug font-bold text-gray-800">{post.title || "식사 일정 공지 초안"}</CardTitle>
                            <CardDescription className="text-sm text-gray-500">
                                관리자 도구 • {post.author || "조직문화팀"}
                            </CardDescription>
                        </CardHeader>
                        
                        <CardContent className="pt-6 pb-8 flex-grow flex flex-col items-center justify-center text-center gap-4 bg-white rounded-b-xl">
                            <div className="p-3 bg-brand-green/10 rounded-full text-brand-green">
                                <Megaphone className="w-6 h-6 animate-pulse" />
                            </div>
                            <div className="space-y-1.5 max-w-md">
                                <h4 className="text-base font-bold text-gray-900">식사 일정 공지 초안이 준비되었습니다</h4>
                                <p className="text-xs text-gray-500 leading-relaxed">
                                    회식 장소와 일정이 확정되었습니다! 우리 파트/팀원 맞춤형의 <strong className="text-brand-green font-semibold">AI 공지 코멘트 3종(정중한/발랄한/웃긴)</strong>을 생성해 보세요.
                                </p>
                            </div>
                            <Button
                                onClick={() => router.push(`/events/${post.eventId || post.id}/notices`)}
                                className="bg-gradient-to-r from-brand-green to-brand-yellow hover:opacity-90 text-white border-0 w-full sm:w-auto min-w-[180px] h-10 px-5 shadow-sm text-xs font-bold transition-all transform hover:scale-[1.01] flex items-center justify-center gap-1.5 rounded-xl"
                            >
                                <Wand2 className="w-4 h-4" />
                                <span>AI 공지 생성하기</span>
                            </Button>
                        </CardContent>
                    </Card>
                );
            }
        }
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
