"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Trash2, Megaphone, Calendar, ThumbsUp, ThumbsDown, Send } from "lucide-react";
import { FormInput } from "@/components/common/FormControls";

export function NoticeForm({ post, isAdminMode, onDelete }) {
    // 좋아요/싫어요 상태
    const [likes, setLikes] = useState(0);
    const [dislikes, setDislikes] = useState(0);
    const [userAction, setUserAction] = useState(null); // 'like' | 'dislike' | null

    // 댓글 상태
    const [commentInput, setCommentInput] = useState("");
    const [comments, setComments] = useState([]);

    const handleLike = () => {
        if (userAction === 'like') {
            setLikes(prev => prev - 1);
            setUserAction(null);
        } else {
            setLikes(prev => prev + 1);
            if (userAction === 'dislike') setDislikes(prev => prev - 1);
            setUserAction('like');
        }
    };

    const handleDislike = () => {
        if (userAction === 'dislike') {
            setDislikes(prev => prev - 1);
            setUserAction(null);
        } else {
            setDislikes(prev => prev + 1);
            if (userAction === 'like') setLikes(prev => prev - 1);
            setUserAction('dislike');
        }
    };

    const handleSubmitComment = (e) => {
        e.preventDefault();
        if (!commentInput.trim()) return;
        setComments(prev => [...prev, { id: Date.now(), text: commentInput, author: "익명" }]);
        setCommentInput("");
    };

    return (
        <Card className="overflow-hidden border-0 h-full w-full rounded-[10px] bg-white flex flex-col">
            <CardHeader className="bg-gray-50/50 pb-4 border-b border-gray-100">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        {post.type === "event" ? (
                            <span className="flex items-center text-xs font-semibold px-2 py-1 bg-red-100 text-red-600 rounded-md">
                                <Calendar className="w-3 h-3 mr-1" />
                                행사
                            </span>
                        ) : (
                            <span className="flex items-center text-xs font-semibold px-2 py-1 bg-blue-50 text-blue-600 rounded-md">
                                <Megaphone className="w-3 h-3 mr-1" />
                                공지
                            </span>
                        )}
                        <span className="text-xs text-gray-500">
                            {post.createdAt?.substring(0, 10).replace(/-/g, '. ')}.
                        </span>
                    </div>
                    
                    {isAdminMode && (
                        <div className="flex items-center gap-2">
                            <Button 
                                variant="ghost" 
                                size="sm" 
                                onClick={onDelete}
                                className="h-7 w-7 p-0 text-gray-400 hover:text-red-500 hover:bg-red-50"
                                title="글 삭제"
                            >
                                <Trash2 className="w-4 h-4" />
                            </Button>
                        </div>
                    )}
                </div>
                <CardTitle className="mt-3 text-lg leading-snug">{post.title}</CardTitle>
                <CardDescription className="text-sm text-gray-500">
                    작성자: {post.author}
                </CardDescription>
            </CardHeader>
            
            <CardContent className="pt-4 pb-4">
                <p className="text-gray-700 text-sm whitespace-pre-wrap leading-relaxed">{post.content}</p>
            </CardContent>

            {/* 한줄평 영역 (댓글) */}
            <div className="bg-gray-50/30 px-4 pt-3 pb-3 border-t border-gray-100 mt-auto">
                {/* 좋아요 / 싫어요 버튼 영역 */}
                <div className="flex justify-center items-center gap-2 mb-2.5">
                    <Button 
                        variant="outline" 
                        size="sm" 
                        onClick={handleLike}
                        className={`rounded-md h-8 px-4 transition-colors ${
                            userAction === 'like' 
                            ? 'bg-brand-green/10 border-brand-green/50 text-brand-green' 
                            : 'text-gray-500 hover:bg-gray-50'
                        }`}
                        title="좋아요"
                    >
                        <ThumbsUp className={`w-4 h-4 ${userAction === 'like' ? 'fill-current' : ''}`} />
                        {likes > 0 && <span className="ml-1.5 font-medium text-xs">{likes}</span>}
                    </Button>
                    <Button 
                        variant="outline" 
                        size="sm" 
                        onClick={handleDislike}
                        className={`rounded-md h-8 px-4 transition-colors ${
                            userAction === 'dislike' 
                            ? 'bg-red-50 border-red-200 text-red-500' 
                            : 'text-gray-500 hover:bg-gray-50'
                        }`}
                        title="싫어요"
                    >
                        <ThumbsDown className={`w-4 h-4 ${userAction === 'dislike' ? 'fill-current' : ''}`} />
                        {dislikes > 0 && <span className="ml-1.5 font-medium text-xs">{dislikes}</span>}
                    </Button>
                </div>

                {comments.length > 0 && (
                    <div className="mb-4 space-y-2 max-h-[150px] overflow-y-auto pr-1">
                        {comments.map(c => (
                            <div key={c.id} className="text-sm bg-white p-2.5 rounded-lg border border-gray-100 shadow-sm flex items-start gap-2">
                                <span className="font-semibold text-gray-700 shrink-0">{c.author}</span>
                                <span className="text-gray-600 break-all">{c.text}</span>
                            </div>
                        ))}
                    </div>
                )}
                
                <form onSubmit={handleSubmitComment} className="flex items-center gap-2">
                    <div className="flex-1">
                        <FormInput
                            name={`comment-${post.id}`}
                            placeholder="공지에 대한 한줄평을 남겨주세요..."
                            value={commentInput}
                            onChange={(e) => setCommentInput(e.target.value)}
                        />
                    </div>
                    <Button type="submit" className="shrink-0 bg-brand-green hover:bg-brand-green/90 text-white rounded-md p-3 h-auto flex items-center justify-center">
                        <Send className="w-5 h-5" />
                    </Button>
                </form>
            </div>
        </Card>
    );
}
