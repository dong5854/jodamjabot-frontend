"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Trash2, StopCircle, CheckSquare } from "lucide-react";
import { FormRadioGroup } from "@/components/common/FormControls";
import { boardService } from "@/features/board/services/boardService";
import { useUser } from "@/context/UserContext";

export function GeneralVoteForm({ post, isAdminMode, onDelete, onCloseVote }) {
    const { userId } = useUser();
    const [options, setOptions] = useState(post.options || []);
    const [selectedOption, setSelectedOption] = useState(null);
    const [hasVoted, setHasVoted] = useState(false);

    const totalVotes = options.reduce((sum, opt) => sum + opt.votes, 0);

    const handleVote = async () => {
        if (!selectedOption || !userId) return;
        
        await boardService.submitVote(post.id, selectedOption, userId);
        setOptions(prev => prev.map(opt => 
            opt.id.toString() === selectedOption ? { ...opt, votes: opt.votes + 1 } : opt
        ));
        setHasVoted(true);
    };

    return (
        <Card className="h-full w-full ] flex flex-col border-0 ring-0 shadow-none bg-transparent rounded-none overflow-hidden">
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
