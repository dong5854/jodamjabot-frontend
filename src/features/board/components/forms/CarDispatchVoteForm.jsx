"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Trash2, StopCircle, CheckSquare, PlayCircle, Car, User } from "lucide-react";
import { FormRadioGroup } from "@/components/common/FormControls";
import { boardService } from "@/features/board/services/boardService";
import { useUser } from "@/context/UserContext";

export function CarDispatchVoteForm({ post, isAdminMode, onDelete, onCloseVote }) {
    const { userId } = useUser();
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

    return (
        <Card className="h-full w-full ] flex flex-col border-0 ring-0 shadow-none bg-transparent rounded-none overflow-hidden">
            <CardHeader className="bg-gray-50/50 pb-4 border-b border-gray-100">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <span className="flex items-center text-xs font-semibold px-2 py-1 bg-brand-green/10 text-brand-green rounded-md">
                            <Car className="w-3 h-3 mr-1" />
                            배차투표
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
            <CardContent className="pt-4 pb-6 flex-grow overflow-y-auto">
                <p className="text-gray-700 text-sm whitespace-pre-wrap leading-relaxed">{post.content}</p>
                
                <div className="mt-6 space-y-3">
                    {(!post.isActive || hasVoted) ? (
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

                            {!post.isActive && (
                                <div className="mt-4 pt-4 border-t border-gray-100">
                                    {isAdminMode && !dispatchResult && (
                                        <Button 
                                            onClick={handlePlay}
                                            disabled={isLoadingDispatch}
                                            className="w-full bg-blue-600 hover:bg-blue-700 text-white mb-4"
                                        >
                                            <PlayCircle className="w-4 h-4 mr-2" />
                                            배차 실행하기
                                        </Button>
                                    )}

                                    {dispatchResult && (
                                        <div className="space-y-4">
                                            <h4 className="font-bold text-gray-800 text-sm">배차 매칭 결과</h4>
                                            
                                            {dispatchResult.allocations?.map((alloc, idx) => (
                                                <div key={idx} className="bg-gray-50 border border-gray-200 rounded-lg p-3">
                                                    <div className="flex items-center gap-2 font-bold text-blue-700 mb-2 border-b border-gray-200 pb-2">
                                                        <Car className="w-4 h-4" />
                                                        {alloc.car_id}
                                                    </div>
                                                    <div className="space-y-1.5 text-sm">
                                                        <div className="flex items-center gap-2">
                                                            <span className="w-12 text-gray-500 font-medium text-xs">운전자</span>
                                                            <span className="font-semibold text-gray-800">{alloc.driver}</span>
                                                        </div>
                                                        <div className="flex items-start gap-2">
                                                            <span className="w-12 text-gray-500 font-medium text-xs mt-0.5">탑승자</span>
                                                            <div className="flex flex-wrap gap-1">
                                                                {alloc.passengers?.length > 0 ? (
                                                                    alloc.passengers.map((p, i) => (
                                                                        <span key={i} className="inline-flex items-center px-2 py-0.5 rounded text-xs bg-white border border-gray-200 text-gray-700">
                                                                            <User className="w-3 h-3 mr-1" />
                                                                            {p}
                                                                        </span>
                                                                    ))
                                                                ) : (
                                                                    <span className="text-gray-400 text-xs">탑승자 없음</span>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}

                                            {(dispatchResult.unassigned_drivers?.length > 0 || dispatchResult.unassigned_passengers?.length > 0) && (
                                                <div className="bg-orange-50 border border-orange-100 rounded-lg p-3 text-sm">
                                                    <h5 className="font-bold text-orange-800 mb-2">미배정 인원</h5>
                                                    {dispatchResult.unassigned_drivers?.length > 0 && (
                                                        <div className="mb-1 text-orange-700">
                                                            <span className="font-semibold mr-2">남는 운전자:</span>
                                                            {dispatchResult.unassigned_drivers.join(", ")}
                                                        </div>
                                                    )}
                                                    {dispatchResult.unassigned_passengers?.length > 0 && (
                                                        <div className="text-orange-700">
                                                            <span className="font-semibold mr-2">남는 탑승자:</span>
                                                            {dispatchResult.unassigned_passengers.join(", ")}
                                                        </div>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    )}
                                    
                                    {!dispatchResult && (
                                        <p className="text-xs text-center text-gray-500">관리자에 의해 종료된 투표입니다.</p>
                                    )}
                                </div>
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
                                className="w-full mt-5 bg-brand-green hover:bg-brand-green/90 text-white shadow-sm disabled:bg-gray-300 disabled:text-gray-500"
                            >
                                투표하기
                            </Button>
                        </div>
                    )}
                </div>
            </CardContent>
        </Card>
    );
}
