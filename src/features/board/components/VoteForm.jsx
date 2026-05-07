"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Trash2, StopCircle, CheckSquare, Car } from "lucide-react";
import { FormRadioGroup } from "@/components/common/FormControls";
import { boardService } from "@/features/board/services/boardService";
import { useUser } from "@/context/UserContext";

export function VoteForm({ post, isAdminMode, onDelete, onCloseVote }) {
    const { user } = useUser();
    // API로 받아온 투표 옵션 데이터를 초기 상태로 사용
    const [options, setOptions] = useState(post.options || []);
    const [selectedOption, setSelectedOption] = useState(null);
    const [hasVoted, setHasVoted] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    
    // post.options 가 외부에서 변경되면 상태 동기화 (새로고침/리스트 갱신 시)
    useEffect(() => {
        if (post.options) {
            setOptions(post.options);
        }
    }, [post.options]);

    // 사용자가 이미 투표했는지 체크 (새로고침 시 유지)
    useEffect(() => {
        if (user && post.options) {
            // userId가 이름일 경우를 대비해 여러 가능성 체크
            const myIds = [
                String(user.userId),
                String(user.id || ""),
                user.username
            ].filter(Boolean);

            console.log(`[VoteForm] ${post.id}번 투표 여부 확인:`, { 
                checkIds: myIds, 
                options: JSON.stringify(post.options.map(o => ({id: o.id, label: o.label, voterIds: o.voterIds})))
            });

            const myVote = post.options.find(opt => 
                opt.voterIds?.some(vid => myIds.includes(String(vid)))
            );

            if (myVote) {
                console.log(`[VoteForm] ${post.id}번 투표 찾음:`, myVote.label);
                setHasVoted(true);
                setSelectedOption(myVote.id.toString());
            } else {
                console.log(`[VoteForm] ${post.id}번 아직 투표 안함`);
            }
        }
    }, [user, post.options]);

    // 배차 결과 모달 상태
    const [dispatchResult, setDispatchResult] = useState(null);
    const [isDispatching, setIsDispatching] = useState(false);

    const totalVotes = options.reduce((sum, opt) => sum + opt.votes, 0);
    const canManage = user?.userId === post.creatorId || user?.userRole === 'CULTURE_MANAGER' || user?.userRole === 'ADMIN';
    const isCarDispatch = post.category === "car_dispatch";

    const handleVote = async () => {
        if (!selectedOption || isSubmitting) return;
        
        setIsSubmitting(true);
        const result = await boardService.submitVote(post.id, selectedOption);
        
        if (result.success) {
            setOptions(prev => prev.map(opt => 
                opt.id.toString() === selectedOption ? { ...opt, votes: opt.votes + 1, voterIds: [...(opt.voterIds || []), String(user.userId)] } : opt
            ));
            setHasVoted(true);
        } else {
            alert("투표 처리에 실패했습니다. 잠시 후 다시 시도해주세요.");
        }
        setIsSubmitting(false);
    };

    const handleDispatch = async () => {
        if (isDispatching) return;
        setIsDispatching(true);
        console.log("[VoteForm] 배차 요청:", post.id);
        const result = await boardService.playCarDispatch(post.id);
        if (result.success) {
            console.log("[VoteForm] 배차 성공:", result.data);
            setDispatchResult(result.data);
        } else {
            console.error("[VoteForm] 배차 에러:", result.error);
            alert("차량 배차에 실패했습니다: " + (result.error || "알 수 없는 오류"));
        }
        setIsDispatching(false);
    };

    return (
        <>
            <Card className="overflow-hidden border-0 h-full w-full rounded-[10px] bg-white flex flex-col">
                <CardHeader className="bg-gray-50/50 pb-4 border-b border-gray-100">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <span className="flex items-center text-xs font-semibold px-2 py-1 bg-brand-green/10 text-brand-green rounded-md">
                            <CheckSquare className="w-3 h-3 mr-1" />
                            투표
                        </span>
                        <span className="text-xs text-gray-500">
                            {post.createdAt.substring(0, 10).replace(/-/g, '. ')}.
                        </span>
                    </div>
                    
                    {isAdminMode && (
                        <div className="flex items-center gap-2">
                            {post.isActive && (
                                <Button 
                                    variant="outline" 
                                    size="sm" 
                                    onClick={onCloseVote}
                                    className="h-7 text-xs border-orange-200 text-orange-600 hover:bg-orange-50 hover:text-orange-700"
                                >
                                    <StopCircle className="w-3 h-3 mr-1" />
                                    투표 종료
                                </Button>
                            )}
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
            <CardContent className="pt-4 pb-6 flex-grow">
                <p className="text-gray-700 text-sm whitespace-pre-wrap leading-relaxed">{post.content}</p>
                
                {/* 투표 UI 영역 */}
                <div className="mt-6 space-y-3">
                    {(!post.isActive || hasVoted) ? (
                        // 결과 보기 화면 (투표 완료 했거나, 투표가 종료된 경우)
                        <div className="space-y-2.5">
                            {options.map(opt => {
                                const percent = totalVotes === 0 ? 0 : Math.round((opt.votes / totalVotes) * 100);
                                const maxVotes = Math.max(...options.map(o => o.votes));
                                const isWinner = opt.votes === maxVotes && maxVotes > 0;
                                
                                return (
                                    <div key={opt.id} className="relative w-full h-10 bg-gray-50 rounded-lg overflow-hidden flex items-center px-3 border border-gray-100">
                                        {/* Progress bar background */}
                                        <div 
                                            className={`absolute left-0 top-0 h-full transition-all duration-700 ease-out ${isWinner ? 'bg-brand-green/20' : 'bg-gray-200'}`}
                                            style={{ width: `${percent}%` }}
                                        />
                                        {/* Content */}
                                        <div className="relative z-10 flex justify-between w-full text-sm font-medium">
                                            <span className={`flex items-center ${isWinner ? 'text-brand-green font-bold' : 'text-gray-700'}`}>
                                                {opt.label}
                                                {isWinner && <CheckSquare className="w-3.5 h-3.5 ml-1.5 inline-block" />}
                                            </span>
                                            <span className="text-gray-600 font-semibold tracking-tight">
                                                {percent}% <span className="text-xs font-normal text-gray-400 ml-1">({opt.votes}명)</span>
                                            </span>
                                        </div>
                                    </div>
                                );
                            })}
                            {!post.isActive && (
                                <p className="text-xs text-center text-gray-500 mt-4 pt-2 border-t border-gray-100">관리자에 의해 종료된 투표입니다.</p>
                            )}
                        </div>
                    ) : (
                        // 투표하기 화면 (투표 가능 상태)
                        <div className="space-y-2">
                            <FormRadioGroup
                                name={`vote-${post.id}`}
                                value={selectedOption}
                                onChange={(e) => setSelectedOption(e.target.value)}
                                options={options.map(opt => ({ value: opt.id.toString(), label: opt.label }))}
                            />
                            
                            <Button 
                                onClick={handleVote}
                                disabled={!selectedOption || isSubmitting}
                                className="w-full mt-5 bg-brand-green hover:bg-brand-green/90 text-white shadow-sm disabled:bg-gray-300 disabled:text-gray-500"
                            >
                                {isSubmitting ? "투표 처리 중..." : "투표하기"}
                            </Button>
                        </div>
                    )}

                    {/* 차량배차 특화 UI (권한 있는 사용자에게 항상 노출) */}
                    {isCarDispatch && canManage && (
                        <div className="mt-4 pt-3 border-t border-gray-100 flex gap-2">
                            {post.isActive && (
                                <Button 
                                    variant="outline" 
                                    size="sm" 
                                    onClick={onCloseVote}
                                    className="w-full h-9 text-xs border-orange-200 text-orange-600 hover:bg-orange-50 hover:text-orange-700"
                                >
                                    <StopCircle className="w-4 h-4 mr-1.5" />
                                    투표완료 (마감)
                                </Button>
                            )}
                            <Button 
                                variant="default" 
                                size="sm" 
                                onClick={handleDispatch}
                                disabled={isDispatching}
                                className="w-full h-9 text-xs bg-brand-green hover:bg-brand-green/90"
                            >
                                <Car className="w-4 h-4 mr-1.5" />
                                {isDispatching ? "배차 중..." : "배차하기"}
                            </Button>
                        </div>
                    )}
                </div>
            </CardContent>
        </Card>

        {/* 배차 결과 팝업 오버레이 (Card 외부로 이동하여 가려짐 방지) */}
        {dispatchResult && (
            <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
                <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md max-h-[85vh] overflow-hidden flex flex-col">
                    <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                        <h3 className="font-bold text-lg text-gray-800 flex items-center gap-2">
                            <Car className="w-5 h-5 text-brand-green" /> 차량 배차 결과
                        </h3>
                        <Button variant="ghost" size="sm" onClick={() => setDispatchResult(null)} className="h-8 w-8 p-0 rounded-full hover:bg-gray-200">
                            ✕
                        </Button>
                    </div>
                    <div className="p-6 overflow-y-auto space-y-5">
                        {dispatchResult.allocations?.map((alloc, idx) => (
                            <div key={idx} className="bg-brand-green/[0.03] border border-brand-green/10 rounded-xl p-4 shadow-sm">
                                <div className="font-bold text-brand-green flex items-center gap-2 mb-3 text-base">
                                    <span className="w-8 h-8 rounded-lg bg-brand-green text-white flex items-center justify-center text-xs font-black">
                                        {idx + 1}
                                    </span>
                                    {alloc.car_id}
                                </div>
                                <div className="text-sm text-gray-700 space-y-2 pl-3 border-l-2 border-brand-green/20 ml-4">
                                    <p><span className="font-semibold text-gray-900">운전자:</span> {alloc.driver}</p>
                                    <p><span className="font-semibold text-gray-900">탑승자:</span> {alloc.passengers.length > 0 ? alloc.passengers.join(", ") : <span className="text-gray-400 italic">없음</span>}</p>
                                </div>
                            </div>
                        ))}

                        {(dispatchResult.unassigned_drivers?.length > 0 || dispatchResult.unassigned_passengers?.length > 0) && (
                            <div className="pt-2 space-y-3">
                                {dispatchResult.unassigned_drivers?.length > 0 && (
                                    <div className="p-4 bg-amber-50 border border-amber-100 rounded-xl text-sm">
                                        <p className="font-bold text-amber-800 mb-1.5 flex items-center gap-1.5">
                                            ⚠️ 차량 배정 없는 운전자
                                        </p>
                                        <p className="text-amber-700 font-medium">{dispatchResult.unassigned_drivers.join(", ")}</p>
                                    </div>
                                )}

                                {dispatchResult.unassigned_passengers?.length > 0 && (
                                    <div className="p-4 bg-rose-50 border border-rose-100 rounded-xl text-sm">
                                        <p className="font-bold text-rose-800 mb-1.5 flex items-center gap-1.5">
                                            ⚠️ 탑승하지 못한 인원
                                        </p>
                                        <p className="text-rose-700 font-medium">{dispatchResult.unassigned_passengers.join(", ")}</p>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                    <div className="p-4 border-t border-gray-100 bg-gray-50 flex justify-end">
                        <Button onClick={() => setDispatchResult(null)} className="bg-brand-green hover:bg-brand-green/90 text-white px-8 h-10 rounded-lg font-bold shadow-md">
                            확인
                        </Button>
                    </div>
                </div>
            </div>
        )}
    </>
);
}
