"use client";

import { useState, useEffect, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Trash2, StopCircle, CheckSquare, Terminal, Calendar } from "lucide-react";
import { FormRadioGroup } from "@/components/common/FormControls";
import { boardService } from "@/features/board/services/boardService";
import { voteService } from "@/features/board/services/voteService";
import { useUser } from "@/context/UserContext";
import { STAGE_MAP } from "@/context/EventContext";
import { scheduleApiService } from "@/features/chat/services/scheduleApiService";

export function ScheduleVoteForm({ post, isAdminMode, onDelete, onCloseVote }) {
    const { userId } = useUser();

    // [EID Debug] 투표 데이터에서 Event ID 추출 (방어적 로직)
    const extractedEventId = post.event_id || post.eventId || post.payload?.event_id || post.payload?.event?.id;
    
    // [DEBUG] 컴포넌트 초기화 및 데이터 수신 로그
    useEffect(() => {
        console.log("!!! [DEBUG] ScheduleVoteForm initialized with post:", post);
        console.log(`!!! [DEBUG MONITOR] Vote(ID:${post.id}) -> Extracted EID:`, extractedEventId);
    }, [post.id, extractedEventId]);

    // [Race Condition Fix] 로컬 상태를 통한 이벤트 정보 관리
    const [localEventData, setLocalEventData] = useState({
        id: null,
        status_code: "CREATED"
    });

    // 이벤트 상태 동기화 (Stage 3a 대응)
    const syncEventStatus = useCallback(async () => {
        if (extractedEventId) {
            try {
                const event = await scheduleApiService.getEvent(extractedEventId);
                if (event) {
                    setLocalEventData({
                        id: event.id || event.event_id,
                        status_code: event.status_code || "CREATED"
                    });
                }
            } catch (err) {
                console.error("Failed to sync event status in ScheduleVoteForm:", err);
            }
        }
    }, [extractedEventId]);

    useEffect(() => {
        syncEventStatus();
    }, [syncEventStatus]);

    const stageInfo = STAGE_MAP[localEventData.status_code] || STAGE_MAP.CREATED;
    const isVotingStage = localEventData.status_code === "DATE_VOTING";

    const [options, setOptions] = useState(post.options || []);
    const [selectedOption, setSelectedOption] = useState(null);
    const [hasVoted, setHasVoted] = useState(!!post.isVoted);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState(null);

    const totalVotes = options.reduce((sum, opt) => sum + opt.votes, 0);

    const handleVote = async () => {
        if (!selectedOption || !userId || isSubmitting) return;
        
        setIsSubmitting(true);
        setError(null);

        const optionId = parseInt(selectedOption, 10);
        console.log("Submitting Vote Payload:", { voteId: post.id, option_id: optionId, user_id: userId });

        try {
            // [FIX] 백엔드 규격에 맞춰 숫자형 또는 배열형(boardService 내부 처리)으로 전달
            await boardService.submitVote(post.id, optionId, userId);
            setHasVoted(true);

            // [Sync] 투표 성공 후 최신 결과(options) 다시 불러오기
            try {
                const refreshed = await voteService.getVote(post.id);
                if (refreshed?.data?.options) {
                    setOptions(refreshed.data.options.map(o => ({
                        id: o.id,
                        label: o.title,
                        votes: o.vote_count
                    })));
                }
            } catch (syncErr) {
                console.error("Failed to refresh vote options:", syncErr);
                // 동기화 실패해도 투표 자체는 성공했으므로 낙관적 업데이트 유지
                setOptions(prev => prev.map(opt => 
                    opt.id === optionId ? { ...opt, votes: opt.votes + 1 } : opt
                ));
            }
        } catch (err) {
            console.error("Vote submission error:", err);
            // 이미 투표한 경우(400) 처리
            if (err.status === 400 || err.response?.status === 400) {
                setHasVoted(true);
                setError("이미 투표에 참여하셨습니다.");
            } else {
                setError(err?.message || "투표 제출에 실패했습니다.");
            }
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Card className="overflow-hidden border-0 h-full w-full rounded-[10px] bg-white flex flex-col">
            <CardHeader className="bg-gray-50/50 pb-4 border-b border-gray-100">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <span className="flex items-center text-xs font-semibold px-2 py-1 bg-brand-green/10 text-brand-green rounded-md">
                            <CheckSquare className="w-3 h-3 mr-1" />
                            투표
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
                <div className="mt-3">
                    {isVotingStage && (
                        <div className="flex items-center gap-1.5 mb-2 animate-pulse">
                            <div className="w-1.5 h-1.5 rounded-full bg-brand-green shadow-[0_0_8px_rgba(16,185,129,0.6)]" />
                            <span className="text-[11px] font-bold text-brand-green uppercase tracking-wider">
                                {stageInfo.label} 진행 중
                            </span>
                        </div>
                    )}
                    <CardTitle className="text-lg leading-snug">{post.title}</CardTitle>
                </div>
                <CardDescription className="text-sm text-gray-500">
                    작성자: {post.author}
                </CardDescription>
            </CardHeader>
            <CardContent className="pt-4 pb-6 flex-grow">
                <p className="text-gray-700 text-sm whitespace-pre-wrap leading-relaxed">{post.content}</p>
                
                <div className="mt-6 space-y-3">
                    {(!post.isActive || hasVoted) ? (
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
                            {!post.isActive && (
                                <p className="text-xs text-center text-gray-500 mt-4 pt-2 border-t border-gray-100">관리자에 의해 종료된 투표입니다.</p>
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
                                disabled={!selectedOption || isSubmitting || hasVoted}
                                className="w-full mt-5 bg-brand-green hover:bg-brand-green/90 text-white shadow-sm disabled:bg-gray-300 disabled:text-gray-500"
                            >
                                {isSubmitting ? "제출 중..." : hasVoted ? "이미 참여한 투표입니다" : "투표하기"}
                            </Button>
                            {error && (
                                <p className="text-xs text-center text-red-500 mt-2 font-medium">{error}</p>
                            )}
                        </div>
                    )}
                </div>
            </CardContent>
        </Card>
    );
}
