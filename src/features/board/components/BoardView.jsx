"use client";

import { useState, useEffect } from "react";
import { useUser } from "@/context/UserContext";
import { NoticeForm } from "./NoticeForm";
import { VoteView } from "./VoteView";
import { TaskView } from "./TaskView";
import { NoticeSentTaskForm } from "./forms/NoticeSentTaskForm";
import { BoardCardSkeletonList } from "./BoardCardSkeleton";
import { boardService } from "@/features/board/services/boardService";
import { useSummary } from "@/features/board/hooks/useSummary";
import { useSelectNotice } from "@/features/board/hooks/useSelectNotice";
import { useRouter, useSearchParams } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Megaphone, Calendar, MapPin, Utensils, Wand2 } from "lucide-react";

export function BoardView() {
    const { isAdminMode, userId, user, toggleAdminMode } = useUser();
    const router = useRouter();
    const searchParams = useSearchParams();
    const { events: completedEvents, fetchCompletedEvents } = useSummary();
    const { isSelecting, selectNotice } = useSelectNotice();

    const handleSelectNotice = async (eventId, type) => {
        try {
            await selectNotice(eventId, type);
            alert("공지 스타일이 최종 선택되었습니다.");
            // Refetch posts to update selection state in the feed
            const data = await boardService.getPosts();
            setPosts(data);
        } catch (err) {
            alert(err.message || "공지 선택 업데이트에 실패했습니다.");
        }
    };

    // Parse ?admin=true parameter and enable admin/agent mode if requested
    useEffect(() => {
        const isAdminParam = searchParams?.get("admin") === "true";
        if (isAdminParam && !isAdminMode) {
            toggleAdminMode();
        }
    }, [searchParams, isAdminMode, toggleAdminMode]);

    // 백엔드가 ``adder_id`` 로 numeric 을 요구하므로 JWT sub(=user.id) 를 우선
    // 사용하고, sub 가 없을 때만 userId 로 fallback.
    const numericUserId = (() => {
        const candidates = [user?.sub, userId];
        for (const c of candidates) {
            const n = Number(c);
            if (Number.isFinite(n) && n > 0) return n;
        }
        return null;
    })();

    const [posts, setPosts] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        let isMounted = true;
        async function fetchPosts() {
            try {
                const data = await boardService.getPosts();
                if (isMounted) setPosts(data);
            } catch (err) {
                console.error("게시글 로드 실패:", err);
            } finally {
                if (isMounted) setIsLoading(false);
            }
        }
        fetchPosts();

        if (isAdminMode) {
            fetchCompletedEvents();
        }

        return () => { isMounted = false; };
    }, [isAdminMode, fetchCompletedEvents]);

    // 글 삭제 액션
    const handleDelete = async (id) => {
        if (confirm("정말 이 게시물을 삭제하시겠습니까?")) {
            await boardService.deletePost(id);
            setPosts(prev => prev.filter(post => post.id !== id));
        }
    };

    // 투표 종료 액션
    const handleCloseVote = async (id) => {
        if (confirm("이 투표를 종료하시겠습니까?")) {
            setIsSubmitting(true);
            try {
                await boardService.closeVote(id);
                setPosts(prev => prev.map(post => 
                    post.id === id ? { ...post, isActive: false } : post
                ));
            } catch (err) {
                console.error("투표 종료 실패:", err);
                alert(err.message || "투표 종료 중 오류가 발생했습니다.");
            } finally {
                setIsSubmitting(false);
            }
        }
    };

    if (isLoading) {
        return <BoardCardSkeletonList count={2} />;
    }

    return (
        <div className="space-y-6">
            {isAdminMode && completedEvents.length > 0 && (
                <div className="space-y-4">
                    <h3 className="text-sm font-bold text-brand-green">대기 중인 완료 행사 ({completedEvents.length}건)</h3>
                    <div className="grid grid-cols-1 gap-4">
                        {completedEvents.map((event) => (
                            <Card key={event.id} className="bg-white border border-brand-green/20 shadow-sm hover:shadow-md transition-shadow">
                                <CardContent className="p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                                    <div className="space-y-2">
                                        <h4 className="text-base font-bold text-gray-900">{event.event_name || event.title}</h4>
                                        <div className="flex flex-wrap items-center gap-2.5 text-xs text-gray-600">
                                            <span className="flex items-center gap-1 bg-gray-50 border border-gray-150 px-2 py-0.5 rounded">
                                                <Calendar className="w-3.5 h-3.5 text-brand-green" />
                                                {event.final_date || "미정"}
                                            </span>
                                            <span className="flex items-center gap-1 bg-gray-50 border border-gray-150 px-2 py-0.5 rounded">
                                                <MapPin className="w-3.5 h-3.5 text-brand-green" />
                                                {event.final_restaurant || "미정"}
                                            </span>
                                            <span className="flex items-center gap-1 bg-gray-50 border border-gray-150 px-2 py-0.5 rounded">
                                                <Utensils className="w-3.5 h-3.5 text-brand-green" />
                                                {event.meal_type === "LUNCH" ? "점심" : "저녁"}
                                            </span>
                                        </div>
                                    </div>
                                    <Button
                                        onClick={() => router.push(`/events/${event.id}/notices`)}
                                        className="sm:self-center shrink-0 bg-gradient-to-r from-brand-green to-brand-yellow hover:opacity-95 text-white shadow font-bold text-xs px-4 py-2 h-9 rounded-md flex items-center gap-1.5 transition-all active:scale-[0.98]"
                                    >
                                        <Wand2 className="w-3.5 h-3.5" />
                                        AI 공지 생성하기
                                    </Button>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </div>
            )}

            {posts.map((post, idx) => {
                const isNoticeTask = post.type === "NOTICE_TASK" || post.type === "notice_task" || post.type === "NOTICE_SENT" || (post.type === "task" && post.status === "NOTICE_SENT");
                if (post.type !== "notice" && post.type !== "vote" && post.type !== "task" && !isNoticeTask) return null;

                return (
                    <div key={post.id} className="relative rounded-xl bg-gradient-to-br from-brand-green via-[#10B981] to-brand-yellow p-[2px] shadow-sm hover:shadow-md transition-shadow">
                        {post.type === "notice" && (
                            <NoticeForm 
                                post={post} 
                                isAdminMode={isAdminMode} 
                                onDelete={() => handleDelete(post.id)} 
                            />
                        )}
                        {post.type === "vote" && (
                            <VoteView 
                                post={post} 
                                index={idx}
                                isAdminMode={isAdminMode} 
                                onDelete={() => handleDelete(post.id)} 
                                onCloseVote={() => handleCloseVote(post.id)} 
                            />
                        )}
                        {post.type === "task" && post.status !== "NOTICE_SENT" && (
                            <TaskView 
                                post={post} 
                                isAdminMode={isAdminMode} 
                                onDelete={() => handleDelete(post.id)} 
                            />
                        )}
                        {isNoticeTask && (
                            <NoticeSentTaskForm 
                                postId={post.id}
                                polite_content={post.polite_content || post.polite_comment}
                                cheerful_content={post.cheerful_content || post.cheerful_comment}
                                funny_content={post.funny_content || post.funny_comment}
                                selected_ai_type={post.selected_ai_type}
                                isSelecting={isSelecting}
                                onSelectNotice={(type) => handleSelectNotice(post.eventId || post.id, type)}
                            />
                        )}
                    </div>
                );
            })}
            
            {posts.length === 0 && (
                <div className="text-center py-12 text-gray-400 border-2 border-dashed border-gray-200 rounded-lg">
                    게시물이 없습니다.
                </div>
            )}
        </div>
    );
}
