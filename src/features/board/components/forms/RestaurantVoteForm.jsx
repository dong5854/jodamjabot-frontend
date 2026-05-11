"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
    Trash2, StopCircle, CheckSquare, Check, Calendar, 
    Utensils, MapPin, ExternalLink, Info, Loader2 
} from "lucide-react";
import { boardService } from "@/features/board/services/boardService";
import { useUser } from "@/context/UserContext";
import { cn } from "@/lib/utils";

export function RestaurantVoteForm({ post, isAdminMode, onDelete, onCloseVote }) {
    const { userId } = useUser();
    const [options, setOptions] = useState(post.options || []);
    const [selectedOptions, setSelectedOptions] = useState([]);
    const [hasVoted, setHasVoted] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const metadata = post.metadata || {};
    const totalVotes = options.reduce((sum, opt) => sum + opt.votes, 0);

    const parseLabel = (label) => {
        // f"{item.restaurant_name} ({item.location}) - {link_str}"[:200] 형식을 파싱
        const match = label.match(/^(.*) \((.*)\) - (.*)$/);
        if (match) {
            return {
                name: match[1],
                address: match[2],
                link: match[3] === "링크 없음" ? null : match[3]
            };
        }
        return { name: label, address: "", link: null };
    };

    const toggleOption = (id) => {
        if (selectedOptions.includes(id)) {
            setSelectedOptions(selectedOptions.filter(o => o !== id));
        } else {
            setSelectedOptions([...selectedOptions, id]);
        }
    };

    const handleVote = async () => {
        if (selectedOptions.length === 0 || !userId) return;
        
        setIsLoading(true);
        try {
            await boardService.submitVote(post.id, selectedOptions, userId);
            // 로컬 상태 즉시 반영 (득표수 +1)
            setOptions(prev => prev.map(opt => 
                selectedOptions.includes(opt.id.toString()) ? { ...opt, votes: opt.votes + 1 } : opt
            ));
            setHasVoted(true);
        } catch (err) {
            alert("투표 중 오류가 발생했습니다. 다시 시도해 주세요.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Card className="overflow-hidden border-0 h-full w-full rounded-[20px] bg-white flex flex-col shadow-sm border border-gray-100">
            {/* 상단 헤더 영역 */}
            <CardHeader className="bg-white pb-4 border-b border-gray-50 px-6">
                <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                        <span className={cn(
                            "flex items-center text-[11px] font-bold px-2 py-0.5 rounded-full",
                            post.isActive ? "bg-brand-green text-white" : "bg-gray-200 text-gray-500"
                        )}>
                            {post.isActive ? "투표 진행 중" : "투표 종료"}
                        </span>
                        <span className="text-[11px] text-gray-400 font-medium">
                            {post.createdAt.substring(0, 10).replace(/-/g, '. ')}
                        </span>
                    </div>
                    
                    {isAdminMode && (
                        <div className="flex items-center gap-1.5">
                            {post.isActive && (
                                <Button 
                                    variant="ghost" 
                                    size="sm" 
                                    onClick={onCloseVote}
                                    className="h-7 px-2 text-[11px] text-orange-500 hover:bg-orange-50 hover:text-orange-600 rounded-lg"
                                >
                                    <StopCircle className="w-3 h-3 mr-1" />
                                    종료
                                </Button>
                            )}
                            <Button 
                                variant="ghost" 
                                size="sm" 
                                onClick={onDelete}
                                className="h-7 w-7 p-0 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-lg"
                                title="투표 삭제"
                            >
                                <Trash2 className="w-3.5 h-3.5" />
                            </Button>
                        </div>
                    )}
                </div>
                
                <CardTitle className="text-xl font-bold text-gray-900 mb-1">{post.title}</CardTitle>
                <CardDescription className="text-sm text-gray-400 flex items-center gap-1">
                    <Info className="w-3 h-3" /> 복수 선택이 가능한 투표입니다.
                </CardDescription>

                {/* 이벤트 요약 정보 바 */}
                {metadata.event_name && (
                    <div className="mt-4 p-3.5 bg-gray-50/80 rounded-2xl border border-gray-100/50 flex flex-wrap gap-y-2 gap-x-4">
                        <div className="flex items-center gap-2 text-[12px] text-gray-600">
                            <Calendar className="w-3.5 h-3.5 text-brand-green" />
                            <span className="font-medium">{metadata.final_date || `${metadata.target_month}월 중`}</span>
                        </div>
                        <div className="flex items-center gap-2 text-[12px] text-gray-600">
                            <Utensils className="w-3.5 h-3.5 text-orange-400" />
                            <span className="font-medium">{metadata.final_menu || "메뉴 미정"}</span>
                        </div>
                        <div className="flex items-center gap-2 text-[12px] text-gray-600">
                            <MapPin className="w-3.5 h-3.5 text-blue-400" />
                            <span className="font-medium">{metadata.meal_type === "LUNCH" ? "점심 회식" : "저녁 회식"}</span>
                        </div>
                    </div>
                )}
            </CardHeader>

            <CardContent className="pt-6 pb-8 flex-grow px-6 overflow-y-auto max-h-[600px] custom-scrollbar">
                <div className="space-y-3.5">
                    {options.map((opt) => {
                        const { name, address, link } = parseLabel(opt.label);
                        const percent = totalVotes === 0 ? 0 : Math.round((opt.votes / totalVotes) * 100);
                        const isSelected = selectedOptions.includes(opt.id.toString());
                        const isVoted = hasVoted || !post.isActive;

                        return (
                            <div 
                                key={opt.id} 
                                onClick={() => !isVoted && toggleOption(opt.id.toString())}
                                className={cn(
                                    "relative group rounded-2xl border transition-all p-4",
                                    isVoted ? "bg-white border-gray-100" : "cursor-pointer bg-white border-gray-100 hover:border-brand-green hover:shadow-md",
                                    isSelected && !isVoted && "border-brand-green ring-1 ring-brand-green/10"
                                )}
                            >
                                {/* 득표율 배경 게이지 (투표 완료 시 노출) */}
                                {isVoted && (
                                    <div 
                                        className="absolute left-0 top-0 h-full bg-brand-green/5 transition-all duration-1000 ease-out z-0"
                                        style={{ width: `${percent}%` }}
                                    />
                                )}

                                <div className="relative z-10 flex items-start gap-4">
                                    {!isVoted && (
                                        <div className={cn(
                                            "w-6 h-6 rounded-lg border-2 flex items-center justify-center flex-shrink-0 mt-0.5 transition-colors",
                                            isSelected ? "bg-brand-green border-brand-green shadow-sm" : "border-gray-200 bg-white"
                                        )}>
                                            {isSelected && <Check className="w-4 h-4 text-white" />}
                                        </div>
                                    )}

                                    <div className="flex-grow min-w-0">
                                        <div className="flex items-center justify-between gap-2 mb-1">
                                            <span className="font-bold text-[15px] text-gray-900 truncate">
                                                {name}
                                            </span>
                                            {/* 득표 상황 정보 */}
                                            <div className="flex items-center gap-2 flex-shrink-0">
                                                <span className="text-[13px] font-bold text-brand-green">
                                                    {percent}%
                                                </span>
                                                <span className="text-[11px] text-gray-400 font-medium">
                                                    ({opt.votes}명)
                                                </span>
                                            </div>
                                        </div>
                                        <p className="text-[12px] text-gray-500 truncate mb-2">{address}</p>
                                        
                                        {link && (
                                            <a 
                                                href={link} 
                                                target="_blank" 
                                                rel="noopener noreferrer"
                                                onClick={(e) => e.stopPropagation()}
                                                className="inline-flex items-center gap-1.5 text-[11px] font-bold text-gray-400 hover:text-brand-green transition-colors mt-1"
                                            >
                                                <ExternalLink className="w-3 h-3" />
                                                상세 정보 보기
                                            </a>
                                        )}
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>

                {/* 투표 액션 버튼 */}
                {!hasVoted && post.isActive && (
                    <Button 
                        onClick={handleVote}
                        disabled={selectedOptions.length === 0 || isLoading}
                        className={cn(
                            "w-full mt-8 h-12 rounded-2xl font-bold text-[15px] transition-all shadow-lg",
                            "bg-gradient-to-r from-brand-green to-emerald-500 hover:from-brand-green/90 hover:to-emerald-500/90 text-white",
                            "disabled:from-gray-200 disabled:to-gray-200 disabled:text-gray-400 disabled:shadow-none"
                        )}
                    >
                        {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : "투표하기"}
                    </Button>
                )}

                {/* 투표 완료 상태 표시 */}
                {(hasVoted || !post.isActive) && (
                    <div className="mt-8 p-4 bg-gray-50 rounded-2xl border border-gray-100 flex items-center justify-center gap-2">
                        <CheckSquare className="w-4 h-4 text-brand-green" />
                        <span className="text-sm font-bold text-gray-600">
                            {!post.isActive ? "이미 종료된 투표입니다." : "참여가 완료된 투표입니다."}
                        </span>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
