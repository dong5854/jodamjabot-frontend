"use client";

import { useState, useEffect } from "react";
import { useUser } from "@/context/UserContext";
import { NoticeForm } from "./NoticeForm";
import { VoteForm } from "./VoteForm";
import { boardService } from "@/features/board/services/boardService";
import { useSummary } from "@/features/board/hooks/useSummary";
import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Megaphone } from "lucide-react";

export function BoardView() {
    const { isAdminMode } = useUser();
    const router = useRouter();
    const [posts, setPosts] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const { events: completedEvents, fetchCompletedEvents } = useSummary();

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
        if (confirm("이 투표를 종료하시겠습니까? (종료 시 게시판에서 사라집니다)")) {
            await boardService.closeVote(id);
            setPosts(prev => prev.filter(post => post.id !== id));
        }
    };

    if (isLoading) {
        return (
            <div className="space-y-6">
                {/* 스켈레톤 UI (로딩 중) */}
                {[1, 2].map(n => (
                    <div key={n} className="h-64 rounded-xl bg-gray-100 animate-pulse border border-gray-200" />
                ))}
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {isAdminMode && (
                <Card 
                    className="cursor-pointer hover:shadow-md transition-shadow bg-gradient-to-br from-brand-green/10 to-brand-yellow/10 border border-brand-green/20"
                    onClick={() => router.push('/admin/notices')}
                >
                    <CardContent className="flex items-center justify-between p-6 h-auto py-5">
                        <div className="flex items-center gap-4">
                            <div className="p-3 bg-white rounded-full shadow-sm">
                                <Megaphone className="w-6 h-6 text-brand-green" />
                            </div>
                            <div>
                                <h3 className="text-lg font-bold text-gray-900">[공지] 건수</h3>
                                <p className="text-sm text-gray-500">완료된 행사의 AI 공지를 확인/생성하세요.</p>
                            </div>
                        </div>
                        <div className="text-3xl font-bold text-brand-green pr-2">
                            {completedEvents.length}건
                        </div>
                    </CardContent>
                </Card>
            )}

            {posts.map(post => {
                if (post.type !== "notice" && post.type !== "vote") return null;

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
                            <VoteForm 
                                post={post} 
                                isAdminMode={isAdminMode} 
                                onDelete={() => handleDelete(post.id)} 
                                onCloseVote={() => handleCloseVote(post.id)} 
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
