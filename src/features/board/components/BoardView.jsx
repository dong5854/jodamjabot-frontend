"use client";

import { useState, useEffect } from "react";
import { useUser } from "@/context/UserContext";
import { NoticeForm } from "./NoticeForm";
import { VoteView } from "./VoteView";
import { TaskView } from "./TaskView";
import { BoardCardSkeletonList } from "./BoardCardSkeleton";
import { boardService } from "@/features/board/services/boardService";

export function BoardView() {
    const { isAdminMode } = useUser();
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
        return () => { isMounted = false; };
    }, []);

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
            {posts.map((post, idx) => {
                if (post.type !== "notice" && post.type !== "vote" && post.type !== "task") return null;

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
                        {post.type === "task" && (
                            <TaskView 
                                post={post} 
                                isAdminMode={isAdminMode} 
                                onDelete={() => handleDelete(post.id)} 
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
