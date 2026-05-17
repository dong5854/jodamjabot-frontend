"use client";

import { useState, useMemo, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Trash2, Megaphone, Heart, Send, Calendar, MapPin, Utensils, ExternalLink } from "lucide-react";
import { FormInput } from "@/components/common/FormControls";
import { apiClient } from "@/lib/apiClient";

export function NoticeForm({ post, isAdminMode, onDelete }) {
    // 좋아요 상태 (단일 하트 버튼 관리)
    const [likes, setLikes] = useState(0);
    const [userAction, setUserAction] = useState(null); // 'like' | null

    // 댓글 상태
    const [commentInput, setCommentInput] = useState("");
    const [comments, setComments] = useState([]);

    // 좋아요 및 댓글 실시간 동기화 바인딩
    useEffect(() => {
        setLikes(post.payload?.likes || 0);
        const mappedComments = (post.payload?.comments || []).map((c, index) => ({
            id: index,
            author: c.user_name || "익명",
            text: c.comment
        }));
        setComments(mappedComments);
        setUserAction(null);
    }, [post.id, post.payload]);

    // 행사 날짜 경과 여부 확인 (피드백 수집용)
    const isExpired = (() => {
        if (post.payload?.status === "COMPLETED") return true;
        const finalDate = post.payload?.final_date;
        if (!finalDate) return false;
        
        try {
            const datePart = String(finalDate).substring(0, 10);
            const [year, month, day] = datePart.split('-').map(Number);
            const eventDate = new Date(year, month - 1, day);
            
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            eventDate.setHours(0, 0, 0, 0);
            
            return eventDate < today;
        } catch (e) {
            return false;
        }
    })();

    // 표시할 공지 문구 결정 및 [일시] 이전 내용만 슬라이싱
    const displayContent = useMemo(() => {
        let content = "";
        if (post.content) {
            content = post.content;
        } else {
            const { selected_ai_type, polite_content, cheerful_content, funny_content } = post.payload || {};
            const typeLower = selected_ai_type?.toLowerCase();
            
            if (typeLower === 'polite') content = polite_content;
            else if (typeLower === 'cheerful') content = cheerful_content;
            else if (typeLower === 'funny') content = funny_content;
            else content = polite_content || cheerful_content || funny_content || "공지 내용이 없습니다.";
        }
        
        // [수정사항 반영] [일시] 이전까지의 내용만 노출
        if (content && content.includes('[일시]')) {
            content = content.split('[일시]')[0];
        }
        return content ? content.trim() : "";
    }, [post.content, post.payload]);

    const handleLike = () => {
        if (userAction === 'like') {
            setLikes(prev => prev - 1);
            setUserAction(null);
        } else {
            setLikes(prev => prev + 1);
            setUserAction('like');
        }
    };

    const handleSubmitComment = async (e) => {
        e.preventDefault();
        if (!commentInput.trim()) return;

        // 행사 피드백인 경우 API 호출을 선행
        if (isExpired && post.payload?.id) {
            try {
                const eventId = post.payload.id;
                const response = await apiClient.post(`/api/v1/events/${eventId}/feedback`, {
                    is_liked: userAction === 'like', // 좋아요 선택 시 true, 아니면 false
                    comment: commentInput
                });
                
                if (!response.ok) {
                    let errMsg = "피드백 제출 중 오류가 발생했습니다.";
                    try {
                        const errJson = await response.json();
                        errMsg = errJson.detail || errJson.message || errMsg;
                    } catch (parseErr) {
                        console.error("에러 JSON 파싱 실패:", parseErr);
                    }
                    throw new Error(errMsg);
                }

                console.log("피드백이 성공적으로 제출되었습니다.");
                
                // API 호출 성공 시에만 로컬 화면에 댓글 반영 및 입력창 초기화
                const newComment = { id: Date.now(), text: commentInput, author: "익명" };
                setComments(prev => [...prev, newComment]);
                setCommentInput("");
            } catch (err) {
                console.error("피드백 제출 실패:", err);
                alert(err.message || "피드백 제출 중 오류가 발생했습니다.");
            }
        } else {
            // 그 외 일반 게시글 예비 처리
            const newComment = { id: Date.now(), text: commentInput, author: "익명" };
            setComments(prev => [...prev, newComment]);
            setCommentInput("");
        }
    };

    return (
        <Card className="h-full w-full flex flex-col border-0 ring-0 shadow-none bg-transparent rounded-none overflow-hidden">
            <CardHeader className="bg-gray-50/50 pb-4 border-b border-gray-100">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <span className="flex items-center text-xs font-semibold px-2 py-1 bg-brand-green/10 text-brand-green rounded-md">
                            <Megaphone className="w-3 h-3 mr-1" />
                            공지
                        </span>
                        <span className="text-xs text-gray-500">
                            {post.createdAt.substring(0, 10).replace(/-/g, '. ')}.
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
            
            <CardContent className="pt-4 pb-4 flex flex-col gap-4">
                {/* 1. 상단: 순수한 공지 내용(텍스트)이 먼저 깔끔하게 노출됩니다. */}
                <p className="text-gray-700 text-sm whitespace-pre-wrap leading-relaxed">{displayContent}</p>

                {/* 2. 하단: 공지 내용 아래에 일시, 장소, 메뉴 정보가 각각 직관적인 아이콘(Icon)과 함께 배치되도록 재배치 */}
                {(post.payload?.status === "NOTICE_SENT" || post.payload?.status === "COMPLETED") && (
                    <div className="mt-2 bg-brand-green/5 rounded-xl p-4 border border-brand-green/10 flex flex-col gap-3">
                        <div className="flex items-center gap-3 text-sm text-gray-700">
                            <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center shadow-sm shrink-0">
                                <Calendar className="w-4 h-4 text-brand-green" />
                            </div>
                            <div className="flex flex-col">
                                <span className="text-[10px] text-gray-400 font-medium leading-none mb-1">일시</span>
                                <span className="font-semibold">{post.payload.final_date || "미정"}</span>
                            </div>
                        </div>

                        <div className="flex items-center gap-3 text-sm text-gray-700">
                            <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center shadow-sm shrink-0">
                                <MapPin className="w-4 h-4 text-brand-green" />
                            </div>
                            <div className="flex flex-col">
                                <span className="text-[10px] text-gray-400 font-medium leading-none mb-1">장소</span>
                                {post.payload.event_link ? (
                                    <a 
                                        href={post.payload.event_link} 
                                        target="_blank" 
                                        rel="noopener noreferrer"
                                        className="font-bold text-brand-green hover:underline flex items-center gap-1"
                                    >
                                        {post.payload.final_restaurant || "미정"}
                                        <ExternalLink className="w-3 h-3" />
                                    </a>
                                ) : (
                                    <span className="font-semibold">{post.payload.final_restaurant || "미정"}</span>
                                )}
                            </div>
                        </div>

                        <div className="flex items-center gap-3 text-sm text-gray-700">
                            <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center shadow-sm shrink-0">
                                <Utensils className="w-4 h-4 text-brand-green" />
                            </div>
                            <div className="flex flex-col">
                                <span className="text-[10px] text-gray-400 font-medium leading-none mb-1">메뉴</span>
                                <span className="font-semibold">{post.payload.final_menu || "미정"}</span>
                            </div>
                        </div>
                    </div>
                )}
            </CardContent>

            {/* 한줄평 영역 (댓글) - 완료된 행사(isExpired === true)인 경우에만 게시글 하단에 피드백 폼 렌더링 */}
            {isExpired && (
                <div className="bg-gray-50/30 px-4 pt-3 pb-3 border-t border-gray-100 mt-auto">
                    {/* 좋아요 (하트) 버튼 영역 - 단일 하트 버튼 디자인 적용 */}
                    <div className="flex justify-center items-center gap-2 mb-2.5">
                        <Button 
                            variant="outline" 
                            size="sm" 
                            onClick={handleLike}
                            className={`rounded-md h-8 px-4 transition-colors ${
                                userAction === 'like' 
                                ? 'bg-red-50 border-red-200 text-red-500 hover:bg-red-50' 
                                : 'text-gray-500 hover:bg-gray-50'
                            }`}
                            title="좋아요"
                        >
                            <Heart className={`w-4 h-4 mr-1.5 ${userAction === 'like' ? 'fill-current text-red-500' : 'text-gray-400'}`} />
                            <span className={userAction === 'like' ? 'text-red-500 font-bold' : 'text-gray-600'}>
                                {userAction === 'like' ? '추천함' : '추천하기'}
                            </span>
                            {likes > 0 && <span className="ml-1.5 font-bold text-xs text-red-500">{likes}</span>}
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
                                placeholder="행사는 어떠셨나요? 소중한 피드백을 남겨주세요!"
                                value={commentInput}
                                onChange={(e) => setCommentInput(e.target.value)}
                            />
                        </div>
                        <Button type="submit" className="shrink-0 bg-brand-green hover:bg-brand-green/90 text-white rounded-md p-3 h-auto flex items-center justify-center">
                            <Send className="w-5 h-5" />
                        </Button>
                    </form>
                    <p className="mt-2 text-[10px] text-gray-400 text-center">
                        * 작성하신 의견은 행사 피드백으로 소중하게 활용됩니다.
                    </p>
                </div>
            )}
        </Card>
    );
}
