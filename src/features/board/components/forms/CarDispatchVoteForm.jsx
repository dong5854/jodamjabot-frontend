"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Trash2, StopCircle, CheckSquare, PlayCircle, Car, User, Terminal, AlertCircle } from "lucide-react";
import { FormRadioGroup } from "@/components/common/FormControls";
import { boardService } from "@/features/board/services/boardService";
import { useUser } from "@/context/UserContext";

export function CarDispatchVoteForm({ post, isAdminMode, onDelete, onCloseVote }) {
    const { userId } = useUser();
    
    // [EID Debug] 투표 데이터에서 Event ID 추출
    const extractedEventId = post.event_id || post.eventId || post.payload?.event_id || post.payload?.event?.id;

    const [options, setOptions] = useState(post.options || []);
    const [selectedOption, setSelectedOption] = useState(null);
    const [hasVoted, setHasVoted] = useState(false);
    const [dispatchResult, setDispatchResult] = useState(null);
    const [isLoadingDispatch, setIsLoadingDispatch] = useState(false);

    const totalVotes = options.reduce((sum, opt) => sum + opt.votes, 0);

    const handleVote = async () => {
        if (!selectedOption || !userId) return;
        
        await boardService.submitVote(post.id, selectedOption, userId);
        setOptions(prev => prev.map(opt => 
            opt.id.toString() === selectedOption ? { ...opt, votes: opt.votes + 1 } : opt
        ));
        setHasVoted(true);
    };

    const handlePlay = async () => {
        setIsLoadingDispatch(true);
        try {
            const result = await boardService.playCarDispatch(post.id);
            setDispatchResult(result);
        } catch (error) {
            alert(error.message || "배차 매칭에 실패했습니다.");
        } finally {
            setIsLoadingDispatch(false);
        }
    };

    const isAdmin = isAdminMode;
    const isCreator = String(post.creator_id || post.creatorId) === String(userId);

    return (
        <Card className="h-full w-full flex flex-col border-0 ring-0 shadow-none bg-transparent rounded-none overflow-hidden">
            <CardHeader className="bg-gray-50/50 pb-4 border-b border-gray-100">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <span className="flex items-center text-xs font-semibold px-2 py-1 bg-brand-green/10 text-brand-green rounded-md">
                            <Car className="w-3 h-3 mr-1" />
                            배차투표
                        </span>
                        {extractedEventId && (
                            <span className="flex items-center text-[10px] font-mono font-bold px-2 py-1 bg-gray-900 text-gray-100 rounded-md shadow-sm">
                                <Terminal className="w-2.5 h-2.5 mr-1 text-gray-400" />
                                EID: {extractedEventId}
                            </span>
                        )}
                        <span className="text-xs text-gray-500">
                            {post.createdAt.substring(0, 10).replace(/-/g, '. ')}.
                        </span>
                    </div>
                    
                    {(isAdmin || isCreator) && (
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
            <CardContent className="pt-4 pb-6 flex-grow overflow-y-auto">
                <p className="text-gray-700 text-sm whitespace-pre-wrap leading-relaxed">{post.content}</p>
                
                <div className="mt-6 space-y-3">
                    {(!post.isActive || hasVoted || dispatchResult) ? (
                        <div className="space-y-4">
                            <div className="space-y-2.5">
                                {options.map(opt => {
                                    const percent = totalVotes === 0 ? 0 : Math.round((opt.votes / totalVotes) * 100);
                                    const maxVotes = Math.max(...options.map(o => o.votes));
                                    const isWinner = opt.votes === maxVotes && maxVotes > 0;
                                    
                                    return (
                                        <div key={opt.id} className="relative w-full h-10 bg-gray-50 rounded-lg overflow-hidden flex items-center px-3 border border-gray-100">
                                            <div 
                                                className={`absolute left-0 top-0 h-full transition-all duration-700 ease-out ${isWinner ? 'bg-brand-green/20' : 'bg-gray-200'}`}
                                                style={{ width: `${percent}%` }}
                                            />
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
                            </div>

                            {dispatchResult && (
                                <div className="mt-4 pt-4 border-t border-gray-100 animate-in fade-in slide-in-from-bottom-2 duration-500">
                                    <h4 className="font-bold text-gray-800 text-sm flex items-center gap-2 mb-3">
                                        <div className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                                        배차 매칭 결과
                                    </h4>
                                    
                                    <div className="grid grid-cols-1 gap-3">
                                        {dispatchResult.allocations?.map((alloc, idx) => (
                                            <div key={idx} className="bg-gray-50 border border-gray-200 rounded-xl p-3 shadow-sm">
                                                <div className="flex items-center justify-between mb-3 border-b border-gray-200/60 pb-2">
                                                    <div className="flex items-center gap-2 font-black text-blue-700 text-xs tracking-tighter">
                                                        <Car className="w-3.5 h-3.5" />
                                                        {alloc.car_id}
                                                    </div>
                                                    <span className="text-xs font-bold text-gray-800">{alloc.driver}</span>
                                                </div>
                                                <div className="flex flex-wrap gap-1.5">
                                                    {alloc.passengers?.length > 0 ? (
                                                        alloc.passengers.map((p, i) => (
                                                            <span key={i} className="inline-flex items-center px-2 py-0.5 rounded-lg text-[10px] font-bold bg-white border border-gray-200 text-gray-600 shadow-sm">
                                                                <User className="w-2.5 h-2.5 mr-1 text-gray-400" />
                                                                {p}
                                                            </span>
                                                        ))
                                                    ) : (
                                                        <span className="text-gray-400 text-[10px] italic">탑승자 없음</span>
                                                    )}
                                                </div>
                                            </div>
                                        ))}
                                    </div>

                                    {(dispatchResult.unassigned_drivers?.length > 0 || dispatchResult.unassigned_passengers?.length > 0) && (
                                        <div className="mt-3 bg-orange-50 border border-orange-100 rounded-xl p-3 text-xs">
                                            <h5 className="font-bold text-orange-800 mb-2 flex items-center gap-1.5">
                                                <AlertCircle className="w-3 h-3" /> 미배정 인원
                                            </h5>
                                            {dispatchResult.unassigned_drivers?.length > 0 && (
                                                <div className="mb-1 text-orange-700">
                                                    <span className="font-semibold mr-1">남는 운전자:</span>
                                                    {dispatchResult.unassigned_drivers.join(", ")}
                                                </div>
                                            )}
                                            {dispatchResult.unassigned_passengers?.length > 0 && (
                                                <div className="text-orange-700">
                                                    <span className="font-semibold mr-1">남는 탑승자:</span>
                                                    {dispatchResult.unassigned_passengers.join(", ")}
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            )}

                            {!dispatchResult && !post.isActive && (
                                <p className="text-xs text-center text-gray-500 pt-4 border-t border-gray-100">관리자에 의해 종료된 투표입니다.</p>
                            )}
                        </div>
                    ) : (
                        <div className="space-y-2">
                            <FormRadioGroup
                                name={`vote-${post.id}`}
                                value={selectedOption}
                                onChange={(e) => setSelectedOption(e.target.value)}
                                options={options.map(opt => ({ value: opt.id.toString(), label: opt.label }))}
                            />
                            
                            <Button 
                                onClick={handleVote}
                                disabled={!selectedOption}
                                className="w-full mt-5 bg-brand-green hover:bg-brand-green/90 text-white shadow-sm disabled:bg-gray-300 disabled:text-gray-500 h-11 rounded-xl font-bold"
                            >
                                투표하기
                            </Button>
                        </div>
                    )}

                    {/* 실행하기 버튼: 투표하기 버튼 아래 또는 결과 화면 아래에 배치 (관리자/생성자 전용) */}
                    {(isAdmin || isCreator) && !dispatchResult && (
                        <Button 
                            onClick={handlePlay}
                            disabled={isLoadingDispatch || totalVotes === 0}
                            className="w-full mt-2 bg-blue-600 hover:bg-blue-700 text-white h-11 rounded-xl shadow-md font-bold transition-all flex items-center justify-center gap-2"
                        >
                            <PlayCircle className="w-4 h-4" />
                            {isLoadingDispatch ? "배차 매칭 중..." : "배차 실행하기"}
                        </Button>
                    )}
                </div>
            </CardContent>
        </Card>
    );
}
