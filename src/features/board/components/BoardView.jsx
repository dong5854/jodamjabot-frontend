"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useUser } from "@/context/UserContext";
import { NoticeForm } from "./NoticeForm";
import { VoteForm } from "./VoteForm";
import { boardService } from "@/features/board/services/boardService";

export function BoardView() {
    const { isAdminMode } = useUser();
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
                        <Link
                            key={`vote-${post.id}`}
                            href={`/vote/${post.id}`}
                            className={`${wrapperClass} block focus:outline-none focus:ring-2 focus:ring-brand-green/40`}
                        >
                            <VoteForm
                                post={post}
                                isAdminMode={isAdminMode}
                                onDelete={() => handleDelete(post.id)}
                                onCloseVote={() => handleCloseVote(post.id)}
                            />
                        </Link>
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
