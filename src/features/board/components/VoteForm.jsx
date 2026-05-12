"use client";

import { useState, useEffect, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Trash2, StopCircle, CheckSquare, Plus, Car, Terminal, Calendar } from "lucide-react";
import { FormRadioGroup, FormInput } from "@/components/common/FormControls";
import { useUser } from "@/context/UserContext";
import { STAGE_MAP } from "@/context/EventContext";
import { scheduleApiService } from "@/features/chat/services/scheduleApiService";

export function VoteForm({
    post,
    isAdminMode,
    onDelete,
    onCloseVote,
    onVote,
    onAddOption,
    onCarDispatch,
}) {
    const { user, userRole } = useUser();
    // STAGE_MAP은 직접 import하여 사용 (전역 컨텍스트 구독 해제)

    // [DEBUG] VoteForm 진입 시점의 post 데이터 검증
    useEffect(() => {
        console.log("!!! [DEBUG] VoteForm initialized with post:", post);
    }, [post.id]);
    
    // [Race Condition Fix] 전역 EventContext 대신 로컬 상태 사용
    const [localEventData, setLocalEventData] = useState({
        id: null,
        status_code: "CREATED",
        snapshot: null
    });

    const stageInfo = STAGE_MAP[localEventData.status_code] || STAGE_MAP.CREATED;

    // [EID Debug] 투표 데이터에서 Event ID 추출 (Payload 우선순위 강화)
    const extractedEventId = post.event_id || post.eventId || post.payload?.event_id || post.payload?.event?.id;
    console.log(`!!! [DEBUG MONITOR] Vote(ID:${post.id}) -> Extracted EID:`, extractedEventId);

    // API로 받아온 투표 옵션 데이터를 초기 상태로 사용
    const [options, setOptions] = useState(post.options || []);
    const [selectedOption, setSelectedOption] = useState(null);
    const [hasVoted, setHasVoted] = useState(!!post.isVoted);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState(null);

    // 새 항목 추가 UI 상태 (allow_add_option=true 한정)
    const [newOptionTitle, setNewOptionTitle] = useState("");
    const [isAddingOption, setIsAddingOption] = useState(false);
    const [addOptionError, setAddOptionError] = useState(null);

    // 차량배차 결과 모달 상태
    const [dispatchResult, setDispatchResult] = useState(null);
    const [isDispatching, setIsDispatching] = useState(false);

    // [Stage 3a Sync] 투표와 연결된 실제 Event 상태 가져오기
    const syncEventStatus = useCallback(async () => {
        if (extractedEventId && post.category === "schedule") {
            try {
                const event = await scheduleApiService.getEvent(extractedEventId);
                if (event) {
                    setLocalEventData({
                        id: event.id || event.event_id,
                        status_code: event.status_code || "CREATED",
                        snapshot: event.snapshot || null
                    });
                }
            } catch (err) {
                console.error("Failed to sync event status:", err);
            }
        }
    }, [extractedEventId, post.category]);

    useEffect(() => {
        syncEventStatus();
    }, [syncEventStatus]);

    // BoardView 가 새 옵션을 push 하면 로컬 state 동기화
    useEffect(() => {
        setOptions(post.options || []);
        setHasVoted(!!post.isVoted);
    }, [post.options, post.isVoted]);

    const totalVotes = options.reduce((sum, opt) => sum + opt.votes, 0);
    const isCarDispatch = post.category === "car_dispatch";
    const isCreator = user?.userId !== undefined && user?.userId === post.creatorId;
    const isPrivilegedRole =
        userRole === "ADMIN" ||
        userRole === "CULTURE_MANAGER" ||
        userRole === "CHANGE_MANAGER";
    const canManage = isCreator || isPrivilegedRole;

    const handleVote = async () => {
        if (!selectedOption || isSubmitting) return;
        setIsSubmitting(true);
        setError(null);

        const optionId = Number(selectedOption);

        // 낙관적 업데이트
        setOptions((prev) =>
            prev.map((opt) => (opt.id === optionId ? { ...opt, votes: opt.votes + 1 } : opt))
        );

        try {
            if (onVote) {
                await onVote(post.id, optionId);
            }
            setHasVoted(true);
        } catch (err) {
            // 중복 투표 에러(400) 처리
            if (err.status === 400 || err.response?.status === 400) {
                setHasVoted(true);
                setError("이미 투표하셨습니다.");
                return;
            }

            // 롤백
            setOptions((prev) =>
                prev.map((opt) =>
                    opt.id === optionId ? { ...opt, votes: Math.max(0, opt.votes - 1) } : opt
                )
            );
            setError(err?.message || "투표 제출에 실패했습니다.");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleAddOptionSubmit = async (e) => {
        e?.preventDefault?.();
        const title = newOptionTitle.trim();
        if (!title || isAddingOption || !onAddOption) return;
        setIsAddingOption(true);
        setAddOptionError(null);
        try {
            await onAddOption(post.id, title);
            setNewOptionTitle("");
        } catch (err) {
            setAddOptionError(err?.message || "항목 추가에 실패했습니다.");
        } finally {
            setIsAddingOption(false);
        }
    };

    const handleDispatch = async () => {
        if (isDispatching || !onCarDispatch) return;
        setIsDispatching(true);
        try {
            const result = await onCarDispatch(post.id);
            setDispatchResult(result);
        } catch (err) {
            alert("차량 배차에 실패했습니다: " + (err?.message || "알 수 없는 오류"));
        } finally {
            setIsDispatching(false);
        }
    };

    const handleCloseVoteLocal = async () => {
        if (!onCloseVote || isSubmitting) return;
        setIsSubmitting(true);
        try {
            await onCloseVote(post.id);
            // 종료 후 즉시 상태 동기화 (Stage 3 -> 4 전이 확인)
            await syncEventStatus();
        } catch (err) {
            console.error("Failed to close vote in VoteForm:", err);
            alert(err.message || "투표 종료에 실패했습니다.");
        } finally {
            setIsSubmitting(false);
        }
    };

    const showAddOption =
        post.allowAddOption && post.isActive && !hasVoted && !!onAddOption;

    const isConfirmed = localEventData.status_code === "DATE_CONFIRMED";

    return (
        <>
            <Card className="h-full w-full ] flex flex-col border-0 ring-0 shadow-none bg-transparent rounded-none overflow-hidden">
                {/* Workflow Debug Monitor (Stage 1 Requirement) */}
                <div className="px-4 py-2 bg-gray-900 border-b border-gray-800 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest flex items-center gap-1.5">
                            <Terminal className="w-3 h-3" />
                            Debug Monitor
                        </span>
                        <div className="flex gap-4">
                            <div className="flex items-center gap-1.5">
                                <span className="text-[9px] text-gray-600 font-bold">EID:</span>
                                <span className="text-[10px] font-mono text-gray-300">
                                    {localEventData.id || extractedEventId || "N/A"} 
                                    {(localEventData.id || extractedEventId) && ` (${typeof (localEventData.id || extractedEventId)})`}
                                </span>
                            </div>
                            <div className="flex items-center gap-1.5">
                                <span className="text-[9px] text-gray-600 font-bold">STATUS:</span>
                                <span className="text-[10px] font-bold text-brand-green">{localEventData.status_code}</span>
                                {!post.isActive && localEventData.status_code !== "DATE_CONFIRMED" && (
                                    <span className="text-[9px] font-black text-red-500 animate-pulse ml-2">
                                        ⚠️ LOAD_DELAY / TRANSITION_ERROR
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>
                    <span className={`px-1.5 py-0.5 rounded ${stageInfo.color} text-[9px] font-bold transition-colors duration-500`}>
                        {stageInfo.label}
                    </span>
                </div>
                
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
                                        onClick={handleCloseVoteLocal}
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
                        {isConfirmed && localEventData.snapshot?.final_date && (
                            <div className="mb-6 p-4 bg-blue-50 border-2 border-blue-100 rounded-xl animate-in fade-in slide-in-from-top-4 duration-500">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 bg-blue-600 rounded-lg shadow-lg shadow-blue-200">
                                        <Calendar className="w-5 h-5 text-white" />
                                    </div>
                                    <div className="text-left">
                                        <p className="text-blue-900 font-black text-sm">일정이 확정되었습니다!</p>
                                        <p className="text-blue-700 text-base font-black">
                                            {new Date(localEventData.snapshot.final_date).toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric' })}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        )}

                        {(!post.isActive || hasVoted || isConfirmed) ? (
                            // 결과 보기 화면
                            <div className="space-y-2.5">
                                {options.map((opt) => {
                                    const percent = totalVotes === 0 ? 0 : Math.round((opt.votes / totalVotes) * 100);
                                    const maxVotes = Math.max(...options.map((o) => o.votes));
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
                                {hasVoted && post.category === "schedule" && (
                                    <p className="text-xs font-bold text-center text-brand-green mt-4 py-2 bg-brand-green/5 rounded-lg border border-brand-green/10">
                                        <CheckSquare className="w-3 h-3 inline-block mr-1" />
                                        이미 참여 완료한 투표입니다.
                                    </p>
                                )}
                                {!post.isActive && (
                                    <p className="text-xs text-center text-gray-500 mt-4 pt-2 border-t border-gray-100">관리자에 의해 종료된 투표입니다.</p>
                                )}
                            </div>
                        ) : (
                            // 투표하기 화면
                            <div className="space-y-2">
                                <FormRadioGroup
                                    name={`vote-${post.id}`}
                                    value={selectedOption}
                                    onChange={(e) => setSelectedOption(e.target.value)}
                                    options={options.map((opt) => ({ value: opt.id.toString(), label: opt.label }))}
                                />

                                {error && (
                                    <p role="alert" className="text-xs font-semibold text-red-500 mt-2">
                                        {error}
                                    </p>
                                )}

                                <Button
                                    onClick={handleVote}
                                    disabled={!selectedOption || isSubmitting || hasVoted}
                                    className="w-full mt-5 bg-brand-green hover:bg-brand-green/90 text-white shadow-sm disabled:bg-gray-300 disabled:text-gray-500"
                                >
                                    {isSubmitting ? "제출 중…" : hasVoted ? "이미 참여한 투표입니다" : "투표하기"}
                                </Button>

                                {showAddOption && (
                                    <form
                                        onSubmit={handleAddOptionSubmit}
                                        className="mt-4 pt-4 border-t border-gray-100 flex items-center gap-2"
                                    >
                                        <FormInput
                                            name={`add-option-${post.id}`}
                                            value={newOptionTitle}
                                            onChange={(e) => setNewOptionTitle(e.target.value)}
                                            placeholder="새 항목 추가"
                                            disabled={isAddingOption}
                                            className="flex-1"
                                        />
                                        <Button
                                            type="submit"
                                            disabled={!newOptionTitle.trim() || isAddingOption}
                                            variant="outline"
                                            size="sm"
                                            className="shrink-0 border-brand-green text-brand-green hover:bg-green-50"
                                        >
                                            <Plus className="w-4 h-4 mr-1" />
                                            {isAddingOption ? "추가 중…" : "추가"}
                                        </Button>
                                    </form>
                                )}
                                {addOptionError && (
                                    <p role="alert" className="text-xs text-red-500 mt-2">
                                        {addOptionError}
                                    </p>
                                )}
                            </div>
                        )}

                        {/* 차량배차 특화 UI (관리 권한 + 카테고리 일치) */}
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
                                {!!onCarDispatch && (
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
                                )}
                            </div>
                        )}
                    </div>
                </CardContent>
            </Card>

            {/* 배차 결과 팝업 오버레이 */}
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
