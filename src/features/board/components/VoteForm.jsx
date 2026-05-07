"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Trash2, StopCircle, CheckSquare, Plus } from "lucide-react";
import { FormRadioGroup, FormInput } from "@/components/common/FormControls";

export function VoteForm({ post, isAdminMode, onDelete, onCloseVote, onVote, onAddOption }) {
    // API로 받아온 투표 옵션 데이터를 초기 상태로 사용
    const [options, setOptions] = useState(post.options || []);
    const [selectedOption, setSelectedOption] = useState(null);
    const [hasVoted, setHasVoted] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState(null);

    // 새 항목 추가 UI 상태 (allow_add_option=true 한정)
    const [newOptionTitle, setNewOptionTitle] = useState("");
    const [isAddingOption, setIsAddingOption] = useState(false);
    const [addOptionError, setAddOptionError] = useState(null);

    // BoardView 가 새 옵션을 push 하면 로컬 state 도 동기화
    useEffect(() => {
        setOptions(post.options || []);
    }, [post.options]);

    const totalVotes = options.reduce((sum, opt) => sum + opt.votes, 0);

    const handleAddOption = async (e) => {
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

    const showAddOption =
        post.allowAddOption && post.isActive && !hasVoted && !!onAddOption;

    const handleVote = async () => {
        if (!selectedOption || isSubmitting) return;
        setIsSubmitting(true);
        setError(null);

        const optionId = Number(selectedOption);

        // 낙관적 업데이트
        setOptions(prev => prev.map(opt =>
            opt.id === optionId ? { ...opt, votes: opt.votes + 1 } : opt
        ));

        try {
            if (onVote) {
                await onVote(post.id, optionId);
            }
            setHasVoted(true);
        } catch (err) {
            // 롤백
            setOptions(prev => prev.map(opt =>
                opt.id === optionId ? { ...opt, votes: Math.max(0, opt.votes - 1) } : opt
            ));
            setError(err?.message || "투표 제출에 실패했습니다.");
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

                            {error && (
                                <p role="alert" className="text-xs font-semibold text-red-500 mt-2">
                                    {error}
                                </p>
                            )}

                            <Button
                                onClick={handleVote}
                                disabled={!selectedOption || isSubmitting}
                                className="w-full mt-5 bg-brand-green hover:bg-brand-green/90 text-white shadow-sm disabled:bg-gray-300 disabled:text-gray-500"
                            >
                                {isSubmitting ? "제출 중…" : "투표하기"}
                            </Button>

                            {showAddOption && (
                                <form
                                    onSubmit={handleAddOption}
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
                </div>
            </CardContent>
        </Card>
    );
}
