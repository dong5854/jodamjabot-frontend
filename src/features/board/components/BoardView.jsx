"use client";

import { useState, useEffect } from "react";
import { useUser } from "@/context/UserContext";
import { NoticeForm } from "./NoticeForm";
import { VoteForm } from "./VoteForm";
import { BoardCardSkeletonList } from "./BoardCardSkeleton";
import { boardService } from "@/features/board/services/boardService";

export function BoardView() {
    const { isAdminMode, userId, user } = useUser();
    // 백엔드가 ``adder_id`` 로 numeric 을 요구하므로 JWT sub(=user.id) 를 우선
    // 사용하고, sub 가 없을 때만 userId 로 fallback (mock/legacy 경로용).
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
        return () => { isMounted = false; };
    }, []);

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

    // 투표 종료 액션
    const handleCloseVote = async (id) => {
        if (!confirm("이 투표를 종료하시겠습니까?")) return;
        try {
            await boardService.closeVote(id);
            setPosts(prev => prev.map(post =>
                post.id === id ? { ...post, isActive: false } : post
            ));
        } catch (err) {
            alert(err?.message || "투표 종료에 실패했습니다.");
        }
    };

    // 인라인 투표 제출 — 카드를 떠나지 않고 board 안에서 직접 투표
    const handleVote = async (postId, optionId) => {
        await boardService.submitVote(postId, optionId, userId);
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
            {posts.map(post => {
                const wrapperClass = "relative rounded-xl bg-gradient-to-br from-brand-green via-[#10B981] to-brand-yellow p-[2px] shadow-sm hover:shadow-md transition-shadow";

                if (post.type === "notice") {
                    return (
                        <div key={`notice-${post.id}`} className={wrapperClass}>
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
                            />
                        </div>
                    );
                }

                if (post.type === "event") {
                    return (
                        <div
                            key={`event-${post.id}`}
                            className="rounded-xl border border-gray-200 bg-white px-5 py-4 shadow-sm"
                        >
                            <p className="text-xs font-semibold text-brand-green">행사</p>
                            <h3 className="mt-1 text-base font-semibold text-gray-800">{post.title}</h3>
                            {post.content && (
                                <p className="mt-1 text-sm text-gray-500">{post.content}</p>
                            )}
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
