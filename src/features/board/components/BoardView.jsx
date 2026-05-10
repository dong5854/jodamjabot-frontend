"use client";

import { useState, useEffect } from "react";
import { useUser } from "@/context/UserContext";
import { NoticeForm } from "./NoticeForm";
import { VoteForm } from "./VoteForm";
import { BoardCardSkeletonList } from "./BoardCardSkeleton";
import { boardService } from "@/features/board/services/boardService";
import { useSummary } from "@/features/board/hooks/useSummary";
import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Megaphone, Calendar } from "lucide-react";

export function BoardView() {
    const { isAdminMode, userId, user } = useUser();
    const router = useRouter();
    const { events: completedEvents, fetchCompletedEvents } = useSummary();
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
    const [error, setError] = useState(null);

    useEffect(() => {
        let isMounted = true;
        async function fetchPosts() {
            try {
                const data = await boardService.getPosts();
                if (isMounted) setPosts(data);
            } catch (err) {
                console.error("게시글 로드 실패:", err);
                if (isMounted) setError(err?.message || "게시글을 불러오지 못했습니다.");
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

    // 글 삭제 액션 (백엔드 미구현 시 alert)
    const handleDelete = async (id) => {
        if (!confirm("정말 이 게시물을 삭제하시겠습니까?")) return;
        try {
            await boardService.deletePost(id);
            setPosts(prev => prev.filter(post => post.id !== id));
        } catch (err) {
            alert(err?.message || "삭제에 실패했습니다.");
        }
    };

    // 투표 종료 액션 — 종료된 투표는 board 에서 즉시 사라진다 (develop 거동)
    const handleCloseVote = async (id) => {
        if (!confirm("이 투표를 종료하시겠습니까? (종료 시 게시판에서 사라집니다)")) return;
        try {
            await boardService.closeVote(id);
            setPosts((prev) => prev.filter((post) => post.id !== id));
        } catch (err) {
            alert(err?.message || "투표 종료에 실패했습니다.");
        }
    };

    // 인라인 투표 제출 — 카드를 떠나지 않고 board 안에서 직접 투표
    const handleVote = async (postId, optionId) => {
        await boardService.submitVote(postId, optionId, userId);
    };

    // 차량배차 매칭 실행 — VoteForm 내부 모달이 결과를 표시
    const handleCarDispatch = async (postId) => {
        return await boardService.playCarDispatch(postId);
    };

    // 인라인 항목 추가 — allow_add_option=true 인 투표 한정
    const handleAddOption = async (postId, title) => {
        if (!numericUserId) {
            throw new Error("로그인 정보를 확인할 수 없어 항목을 추가할 수 없습니다.");
        }
        const updatedOptions = await boardService.addVoteOption(postId, {
            adderId: numericUserId,
            title,
        });
        setPosts((prev) =>
            prev.map((p) => (p.id === postId ? { ...p, options: updatedOptions } : p))
        );
    };

    if (isLoading) {
        return <BoardCardSkeletonList count={3} />;
    }

    if (error) {
        return (
            <div className="text-center py-12 text-sm text-red-500 border-2 border-dashed border-red-200 bg-red-50/40 rounded-lg">
                {error}
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {isAdminMode && (
                <Card
                    className="cursor-pointer hover:shadow-md transition-shadow bg-gradient-to-br from-brand-green/10 to-brand-yellow/10 ring-0 border border-brand-green"
                    onClick={() => router.push('/admin/notices')}
                >
                    <CardContent className="flex items-center justify-between px-5 py-2 h-auto">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-white rounded-full shadow-sm flex items-center justify-center">
                                <Megaphone className="w-4 h-4 text-red-500" />
                            </div>
                            <div>
                                <h3 className="text-sm font-bold text-gray-900 leading-tight">[공지] 건수</h3>
                                <p className="text-[11px] text-gray-500 mt-0.5">완료된 행사의 AI 공지를 확인/생성하세요!</p>
                            </div>
                        </div>
                        <div className="text-xl font-bold text-brand-green pr-1">
                            {completedEvents.length}건
                        </div>
                    </CardContent>
                </Card>
            )}

            {posts.filter(post => post.type !== "event").map(post => {
                const wrapperClass = "relative rounded-xl bg-gradient-to-br from-brand-green via-[#10B981] to-brand-yellow p-[2px] shadow-sm hover:shadow-md transition-shadow";

                if (post.type === "notice" || post.type === "event") {
                    return (
                        <div key={`${post.type}-${post.id}`} className={wrapperClass}>
                            <NoticeForm
                                post={post}
                                isAdminMode={isAdminMode}
                                onDelete={() => handleDelete(post.id)}
                            />
                        </div>
                    );
                }

                if (post.type === "vote") {
                    return (
                        <div key={`vote-${post.id}`} className={wrapperClass}>
                            <VoteForm
                                post={post}
                                isAdminMode={isAdminMode}
                                onDelete={() => handleDelete(post.id)}
                                onCloseVote={() => handleCloseVote(post.id)}
                                onVote={handleVote}
                                onAddOption={handleAddOption}
                                onCarDispatch={handleCarDispatch}
                            />
                        </div>
                    );
                }



                return null;
            })}

            {posts.length === 0 && (
                <div className="text-center py-12 text-gray-400 border-2 border-dashed border-gray-200 rounded-lg">
                    게시물이 없습니다.
                </div>
            )}
        </div>
    );
}
