"use client";

import { useState, useEffect } from "react";
import { optionService } from "../../services/optionService";
import { voteService } from "@/features/board/services/voteService";
import { useUser } from "@/context/UserContext";
import { Button } from "@/components/ui/button";
import { Car, CheckCircle2, User, Users, Play, AlertCircle } from "lucide-react";
import { CarDispatchForm } from "./CarDispatchForm";
import { boardService } from "@/features/board/services/boardService";

export function CarDispatchVoteEmbed({ onMessage, formData, onChange, onSubmit, isLoading: parentLoading }) {
    const { userId, user } = useUser();
    const [activeVote, setActiveVote] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isVoting, setIsVoting] = useState(false);
    const [hasVoted, setHasVoted] = useState(false);
    const [dispatchResult, setDispatchResult] = useState(null);
    const [isPlaying, setIsPlaying] = useState(false);

    const fetchActiveVote = async () => {
        setIsLoading(true);
        try {
            const vote = await optionService.getActiveCarDispatchVote();
            setActiveVote(vote);
            if (vote && userId) {
                // 이미 투표했는지 확인
                const userVoted = vote.options.some(opt => 
                    opt.voter_ids.some(vid => String(vid) === String(userId))
                );
                setHasVoted(userVoted);
            }
        } catch (err) {
            console.error("Failed to fetch active car dispatch vote:", err);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchActiveVote();
    }, [userId]);

    const handleVote = async (optionId) => {
        if (!activeVote || !userId || isVoting || isPlaying) return;
        setIsVoting(true);
        try {
            await voteService.submitVote(activeVote.id, optionId, userId);
            onMessage("assistant", "✅ 투표가 성공적으로 반영되었습니다!");
            fetchActiveVote(); // 데이터 갱신
        } catch (err) {
            console.error("Vote failed:", err);
            onMessage("assistant", "❌ 투표 제출 중 오류가 발생했습니다.");
        } finally {
            setIsVoting(false);
        }
    };

    const handlePlay = async () => {
        if (!activeVote || isPlaying) return;
        setIsPlaying(true);
        try {
            const result = await boardService.playCarDispatch(activeVote.id);
            setDispatchResult(result);
            onMessage("assistant", "🚗 차량배차 매칭이 완료되었습니다! 아래 결과를 확인해 주세요.");
            // 투표 종료 후 상태 갱신을 위해 약간의 지연 후 호출
            setTimeout(fetchActiveVote, 1000);
        } catch (err) {
            console.error("Dispatch play failed:", err);
            onMessage("assistant", "❌ 배차 매칭 중 오류가 발생했습니다.");
        } finally {
            setIsPlaying(false);
        }
    };

    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center py-8 space-y-3">
                <div className="w-8 h-8 border-4 border-brand-green border-t-transparent rounded-full animate-spin"></div>
                <p className="text-xs text-gray-500 font-medium">진행 중인 투표를 확인하는 중...</p>
            </div>
        );
    }

    // 결과가 있으면 결과 화면 표시
    if (dispatchResult) {
        return (
            <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="flex items-center gap-2 mb-2">
                    <div className="p-1.5 bg-brand-green/10 rounded-lg">
                        <Car className="w-4 h-4 text-brand-green" />
                    </div>
                    <h3 className="text-sm font-extrabold text-gray-800">배차 매칭 결과</h3>
                </div>

                <div className="space-y-3">
                    {dispatchResult.allocations?.map((alloc, idx) => (
                        <div key={idx} className="bg-gray-50 border border-gray-100 rounded-2xl p-4 space-y-3">
                            <div className="flex items-center justify-between border-b border-gray-200/50 pb-2">
                                <span className="text-xs font-black text-brand-green tracking-tighter uppercase">{alloc.car_id}</span>
                                <div className="flex items-center gap-1.5">
                                    <User className="w-3 h-3 text-gray-400" />
                                    <span className="text-sm font-bold text-gray-800">{alloc.driver}</span>
                                </div>
                            </div>
                            <div className="flex flex-wrap gap-1.5">
                                {alloc.passengers?.map((p, i) => (
                                    <span key={i} className="inline-flex items-center px-2.5 py-1 rounded-lg bg-white border border-gray-100 text-[11px] font-bold text-gray-600 shadow-sm">
                                        <Users className="w-3 h-3 mr-1 text-gray-400" />
                                        {p}
                                    </span>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>

                {(dispatchResult.unassigned_drivers?.length > 0 || dispatchResult.unassigned_passengers?.length > 0) && (
                    <div className="bg-orange-50/50 border border-orange-100 rounded-xl p-3 space-y-2">
                        <div className="flex items-center gap-1.5 text-orange-800 font-bold text-[11px]">
                            <AlertCircle className="w-3.5 h-3.5" /> 미배정 인원
                        </div>
                        <div className="text-[10px] text-orange-700 leading-relaxed font-medium">
                            {dispatchResult.unassigned_drivers?.length > 0 && <div>남는 운전자: {dispatchResult.unassigned_drivers.join(", ")}</div>}
                            {dispatchResult.unassigned_passengers?.length > 0 && <div>남는 탑승자: {dispatchResult.unassigned_passengers.join(", ")}</div>}
                        </div>
                    </div>
                )}
            </div>
        );
    }

    // 진행 중인 투표가 없으면 기존 Setup 폼 표시
    if (!activeVote) {
        return (
            <div className="space-y-4">
                <CarDispatchForm formData={formData} onChange={onChange} isLoading={parentLoading} />
                <Button 
                    onClick={async () => {
                        await onSubmit();
                        fetchActiveVote(); // 투표 생성 후 상태 갱신
                    }}
                    disabled={parentLoading || !formData?.event_id || formData?.event_status === 'CARPOOL_VOTING'}
                    className="w-full bg-brand-green hover:bg-brand-green/90 text-white font-bold py-6 rounded-xl shadow-lg transition-all"
                >
                    {parentLoading ? "투표 생성 중..." : "차량배차 투표 시작하기"}
                </Button>
            </div>
        );
    }

    // 진행 중인 투표가 있으면 투표 UI 표시
    const totalVotes = activeVote.options.reduce((sum, opt) => sum + opt.vote_count, 0);
    const isAdmin = user?.role === 'admin' || user?.is_admin;
    const isCreator = String(activeVote.creator_id) === String(userId);

    return (
        <div className="space-y-5 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex items-center justify-between">
                <h3 className="text-sm font-extrabold text-gray-800 flex items-center gap-2">
                    <span className="p-1.5 bg-brand-green/10 rounded-lg">
                        <Car className="w-4 h-4 text-brand-green" />
                    </span>
                    현재 진행 중인 차량배차 투표
                </h3>
                <span className="text-[10px] font-bold px-2 py-0.5 bg-brand-green text-white rounded-full uppercase tracking-wider">
                    Live
                </span>
            </div>

            <div className="bg-gray-50 rounded-2xl p-4 border border-gray-100 space-y-4">
                <p className="text-xs text-gray-600 font-medium leading-relaxed">
                    &quot;{activeVote.title}&quot;에 참여해 주세요. 투표 결과에 따라 차량 배차가 결정됩니다.
                </p>

                <div className="space-y-2.5">
                    {activeVote.options.map(opt => {
                        const percent = totalVotes === 0 ? 0 : Math.round((opt.vote_count / totalVotes) * 100);
                        const isUserChoice = opt.voter_ids.some(vid => String(vid) === String(userId));

                        return (
                            <div key={opt.id} className="relative group">
                                <button
                                    onClick={() => handleVote(opt.id)}
                                    disabled={isVoting || isPlaying}
                                    className={`relative w-full h-11 rounded-xl border-2 transition-all duration-300 flex items-center px-4 overflow-hidden
                                        ${isUserChoice 
                                            ? 'border-brand-green bg-brand-green/5' 
                                            : 'border-white bg-white hover:border-gray-200 shadow-sm'
                                        }`}
                                >
                                    {/* Progress Bar Background */}
                                    <div 
                                        className={`absolute left-0 top-0 h-full transition-all duration-1000 ease-out opacity-10
                                            ${isUserChoice ? 'bg-brand-green' : 'bg-gray-400'}`}
                                        style={{ width: `${percent}%` }}
                                    />

                                    <div className="relative z-10 flex justify-between items-center w-full">
                                        <div className="flex items-center gap-2.5">
                                            {opt.title === "운전자" && <User className={`w-4 h-4 ${isUserChoice ? 'text-brand-green' : 'text-gray-400'}`} />}
                                            {opt.title === "탑승자" && <Users className={`w-4 h-4 ${isUserChoice ? 'text-brand-green' : 'text-gray-400'}`} />}
                                            <span className={`text-sm font-bold ${isUserChoice ? 'text-brand-green' : 'text-gray-700'}`}>
                                                {opt.title}
                                            </span>
                                        </div>
                                        
                                        <div className="flex items-center gap-3">
                                            <span className="text-[10px] font-black text-gray-400">
                                                {opt.vote_count}명 ({percent}%)
                                            </span>
                                            {isUserChoice && <CheckCircle2 className="w-4 h-4 text-brand-green animate-in zoom-in duration-300" />}
                                        </div>
                                    </div>
                                </button>
                            </div>
                        );
                    })}
                </div>

                {(isAdmin || isCreator) && (
                    <Button 
                        onClick={handlePlay}
                        disabled={isPlaying || totalVotes === 0}
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold h-11 rounded-xl shadow-md transition-all flex items-center justify-center gap-2"
                    >
                        {isPlaying ? (
                            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        ) : (
                            <Play className="w-4 h-4 fill-current" />
                        )}
                        {isPlaying ? "배차 매칭 중..." : "배차 실행하기"}
                    </Button>
                )}
            </div>

            <div className="flex items-center justify-between px-1">
                <p className="text-[10px] text-gray-400 font-medium">
                    전체 {totalVotes}명 참여 중
                </p>
                {hasVoted && (
                    <p className="text-[10px] text-brand-green font-bold flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" /> 참여 완료
                    </p>
                )}
            </div>
            
            {!hasVoted && (
                <p className="text-[10px] text-center text-gray-400 italic">
                    위 항목 중 하나를 클릭하여 즉시 투표할 수 있습니다.
                </p>
            )}
        </div>
    );
}

export const carDispatchVoteEmbedConfig = {
    greeting: "현재 진행 중인 차량배차 투표가 있습니다! 역할을 선택해 주시거나, 새로운 투표를 만드시려면 '새로 만들기'를 입력해 주세요.",
    getSummary: (formData) => {
        const parts = [];
        if (formData.event_name) parts.push(`- 대상 행사: ${formData.event_name}`);
        return parts.length > 0 ? parts.join('\n') : '입력 내용 없음';
    },
    embed: true,
};
