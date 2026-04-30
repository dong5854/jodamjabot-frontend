"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { apiClient } from "@/lib/apiClient";
import { useUser } from "@/context/UserContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader2, CheckCircle2, Clock, Plus, MousePointerClick, MapPin, Users, ExternalLink, Star } from "lucide-react";
import { cn } from "@/lib/utils";

export default function VotePage() {
  const params = useParams();
  const voteId = params.id;
  const { user, userId, isAuthenticated } = useUser();

  const [voteData, setVoteData] = useState(null);
  const [selectedOptions, setSelectedOptions] = useState([]);
  const [newOptionTitle, setNewOptionTitle] = useState("");
  
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isAddingOption, setIsAddingOption] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const fetchVoteData = async () => {
    try {
      const res = await apiClient.get(`/api/v1/votes/${voteId}`);
      if (!res.ok) {
        throw new Error("투표 정보를 불러오는데 실패했습니다.");
      }
      const data = await res.json();
      setVoteData(data.data);
      
      // 이미 투표한 이력이 있는지 확인해서 세팅 (voter_ids에 현재 userId가 있는지)
      if (data.data?.options && userId) {
        const preSelected = data.data.options
          .filter(opt => opt.voter_ids?.includes(String(userId)))
          .map(opt => opt.id);
        setSelectedOptions(preSelected);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (voteId) {
      fetchVoteData();
    }
  }, [voteId, userId]);

  const toggleOption = (optionId) => {
    if (voteData?.allow_multiple_choice) {
      setSelectedOptions((prev) =>
        prev.includes(optionId)
          ? prev.filter((id) => id !== optionId)
          : [...prev, optionId]
      );
    } else {
      setSelectedOptions([optionId]);
    }
  };

  const handleVoteSubmit = async () => {
    if (selectedOptions.length === 0) {
      setError("항목을 최소 1개 이상 선택해주세요.");
      return;
    }
    if (!userId) {
      setError("사용자 정보를 확인할 수 없습니다. 다시 로그인해주세요.");
      return;
    }

    setIsSubmitting(true);
    setError("");
    setSuccessMessage("");

    try {
      const payload = {
        voter_id: String(userId),
        option_ids: selectedOptions,
      };
      
      const res = await apiClient.post(`/api/v1/votes/${voteId}/cast`, payload);
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.detail || errorData.message || "투표에 실패했습니다.");
      }
      
      setSuccessMessage("투표가 성공적으로 완료되었습니다!");
      await fetchVoteData(); // 데이터 새로고침
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAddOption = async (e) => {
    e.preventDefault();
    if (!newOptionTitle.trim()) return;
    if (!userId) {
      setError("사용자 정보를 확인할 수 없습니다.");
      return;
    }

    setIsAddingOption(true);
    setError("");
    setSuccessMessage("");

    try {
      const payload = {
        adder_id: parseInt(userId, 10),
        title: newOptionTitle.trim()
      };
      const res = await apiClient.post(`/api/v1/votes/${voteId}/options`, payload);
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.detail || errorData.message || "항목 추가에 실패했습니다.");
      }
      
      setNewOptionTitle("");
      setSuccessMessage("새 항목이 추가되었습니다.");
      await fetchVoteData();
    } catch (err) {
      setError(err.message);
    } finally {
      setIsAddingOption(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-gray-500" />
      </div>
    );
  }

  if (!voteData) {
    return (
      <div className="flex flex-col items-center justify-center h-[50vh] space-y-4">
        <p className="text-red-500">{error || "투표를 찾을 수 없습니다."}</p>
      </div>
    );
  }

  // Parse total votes to calculate percentages
  const totalVotes = voteData.options.reduce((sum, opt) => sum + opt.vote_count, 0);
  
  // 날짜 포맷팅
  const endDate = new Date(voteData.end_date);
  const isExpired = endDate < new Date();

  return (
    <main className="flex min-h-[calc(100vh-3rem)] flex-col items-center py-10 px-4 md:px-0 bg-gray-50/50">
      <div className="w-full max-w-2xl space-y-6">
        
        {/* 투표 헤더 */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-8 space-y-4">
          <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
            <span className="px-2 py-1 bg-brand-green/10 text-brand-green rounded-md font-medium text-xs">
              {voteData.title.includes("식당") || voteData.title.includes("맛집") ? "맛집 투표" : "일반 투표"}
            </span>
            {voteData.is_anonymous && (
              <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded-md font-medium text-xs">
                익명
              </span>
            )}
            <span className="flex items-center gap-1 ml-auto font-medium">
              <Clock className="w-3.5 h-3.5 text-gray-400" />
              {isExpired ? "마감됨" : `${endDate.toLocaleString()} 마감`}
            </span>
          </div>
          
          <h1 className="text-2xl md:text-3xl font-bold text-gray-700 tracking-tight">
            {voteData.title.split(' ').map((word, i, arr) => 
              i === arr.length - 1 ? (
                <span key={i} className="bg-gradient-to-r from-brand-green to-brand-yellow bg-clip-text text-transparent font-extrabold">{word}</span>
              ) : (
                <span key={i}>{word} </span>
              )
            )}
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            {voteData.allow_multiple_choice ? "다중 선택이 가능합니다." : "하나의 항목만 선택할 수 있습니다."}
          </p>

          {error && (
            <div className="mt-5 px-4 py-3 rounded-xl bg-red-50 border border-red-100 text-sm text-red-600 flex items-start gap-2">
              <span className="mt-0.5 shrink-0">⚠️</span>
              <span>{error}</span>
            </div>
          )}
          {successMessage && (
            <div className="mt-5 px-4 py-3 rounded-xl bg-brand-green/10 border border-brand-green/20 text-sm text-brand-green flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 shrink-0 w-4 h-4" />
              <span>{successMessage}</span>
            </div>
          )}
        </div>

        {/* 투표 항목 리스트 */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-8">
          <div className="space-y-3">
            {voteData.options.map((option) => {
              const isSelected = selectedOptions.includes(option.id);
              const percentage = totalVotes > 0 ? Math.round((option.vote_count / totalVotes) * 100) : 0;
              
              // 강력한 텍스트 파싱 로직 (예외 상황 및 LLM 문자열 잘림 대응)
              let displayName = option.title;
              let address = "";
              let link = "";
              let rating = "";
              let extractedUrl = null;
              
              // 백엔드 VoteResponse에 category가 포함되지 않을 수 있으므로, 제목으로 식당 투표 여부를 유추하거나 링크가 있으면 파싱 시도
              const isRestaurantVote = voteData.title.includes("식당") || voteData.title.includes("맛집") || option.title.includes("http");
              
              if (isRestaurantVote) {
                let rawTitle = option.title;
                
                // 1) URL 파싱 및 분리
                const urlMatch = rawTitle.match(/https?:\/\/[^\s>]+/);
                if (urlMatch) {
                   extractedUrl = urlMatch[0];
                   link = extractedUrl;
                   rawTitle = rawTitle.replace(extractedUrl, "").trim();
                }
                
                // 쓰레기 문자 정리 ("- 링크 없음" 등)
                rawTitle = rawTitle.replace(/\s*[-–—]\s*링크 없음\s*$/, "").trim();
                rawTitle = rawTitle.replace(/\s*[-–—]\s*$/, "").trim();
                
                // 2) 주소 추출 (통상적으로 끝부분 괄호 안에 주소가 존재함)
                const addressMatch = rawTitle.match(/\s*\(([^)]+)\)?$/);
                if (addressMatch && addressMatch[1].length > 2 && !addressMatch[1].includes("평점")) {
                   address = addressMatch[1].trim();
                   rawTitle = rawTitle.replace(addressMatch[0], "").trim();
                } else {
                   // 정규식 실패 시 강제 탐색
                   const lastOpen = rawTitle.lastIndexOf("(");
                   if (lastOpen !== -1 && lastOpen > rawTitle.length * 0.4) {
                       const extracted = rawTitle.slice(lastOpen + 1).replace(/\)+$/, "").trim();
                       if (!extracted.includes("평점")) {
                           address = extracted;
                           rawTitle = rawTitle.slice(0, lastOpen).trim();
                       }
                   }
                }
                
                // 3) 평점 추출
                const ratingMatch = rawTitle.match(/\(평점:?\s*([\d.]+)(\/5\.0)?\)/);
                if (ratingMatch) {
                   rating = ratingMatch[1];
                   rawTitle = rawTitle.replace(ratingMatch[0], "").trim();
                }
                
                // 혹시 여전히 쓰레기 괄호가 남아있다면 정리 (예: 잘린 문자열)
                rawTitle = rawTitle.replace(/\(\s*$/, "").trim();
                
                displayName = rawTitle;
              }

              return (
                <div
                  key={option.id}
                  onClick={() => !isExpired && toggleOption(option.id)}
                  className={cn(
                    "relative overflow-hidden border rounded-xl p-5 cursor-pointer transition-all duration-200",
                    isSelected
                      ? "border-brand-green bg-brand-green/5 shadow-sm ring-1 ring-brand-green"
                      : "border-gray-200 hover:border-brand-green/40 hover:shadow-sm bg-white",
                    isExpired && "opacity-75 cursor-not-allowed hover:border-gray-200 hover:shadow-none hover:bg-white"
                  )}
                >
                  {/* 진행바 (결과 보기 시 또는 투표 후) */}
                  <div 
                    className="absolute top-0 left-0 bottom-0 bg-brand-green/10 -z-10 transition-all duration-700 ease-out"
                    style={{ width: `${percentage}%` }}
                  />
                  
                  <div className="flex items-start gap-4">
                    <div className="flex-shrink-0 mt-0.5">
                      <div className={cn(
                        "w-5 h-5 flex items-center justify-center border transition-colors duration-200",
                        isSelected ? "bg-brand-green border-brand-green text-white shadow-sm shadow-brand-green/30" : "border-gray-300 bg-white",
                        !voteData.allow_multiple_choice ? "rounded-full" : "rounded-md"
                      )}>
                        {isSelected && <CheckCircle2 className="w-3.5 h-3.5" />}
                      </div>
                    </div>
                    
                    <div className="flex-grow min-w-0">
                      <div className="flex justify-between items-start gap-4">
                        <div className="flex flex-col gap-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className={cn("font-bold text-[15px] truncate", isSelected ? "text-brand-green" : "text-gray-800")}>
                              {displayName}
                            </span>
                            {rating && (
                              <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-yellow-50 text-yellow-700 text-[11px] font-bold border border-yellow-100">
                                <Star className="w-3 h-3 fill-yellow-500 text-yellow-500" />
                                {rating}
                              </span>
                            )}
                          </div>
                          
                          {address && (
                            <div className="flex items-center gap-1.5 text-xs text-gray-500 mt-0.5">
                              <MapPin className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                              <span className="truncate">{address}</span>
                            </div>
                          )}
                        </div>
                        
                        {/* 득표 수 뱃지 */}
                        <div className="flex-shrink-0 flex items-center">
                          <div className={cn(
                            "flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-sm font-semibold transition-colors",
                            isSelected ? "bg-white border-brand-green/30 text-brand-green shadow-sm" : "bg-gray-50 border-gray-100 text-gray-600"
                          )}>
                            <Users className={cn("w-3.5 h-3.5", isSelected ? "text-brand-green" : "text-gray-400")} />
                            <span>{option.vote_count}표</span>
                            {totalVotes > 0 && (
                              <span className={cn("text-xs font-medium", isSelected ? "text-brand-green/70" : "text-gray-400")}>
                                ({percentage}%)
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {(link && link !== "링크 없음") && (
                        <div className="mt-3.5 pt-3 border-t border-gray-100/60">
                          {extractedUrl ? (
                            <a 
                              href={extractedUrl} 
                              target="_blank" 
                              rel="noreferrer" 
                              className={cn(
                                "inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors",
                                isSelected ? "text-brand-green bg-white hover:bg-brand-green/10" : "text-gray-600 bg-gray-50 hover:bg-gray-100"
                              )}
                              onClick={(e) => e.stopPropagation()}
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                              상세보기
                            </a>
                          ) : (
                            <p className="text-xs text-gray-500">{link}</p>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {!isExpired && (
            <Button
              className={cn(
                "w-full !h-[46px] mt-6 rounded-xl font-semibold text-sm text-white",
                "bg-gradient-to-r from-brand-green to-emerald-500",
                "hover:from-brand-green/90 hover:to-emerald-500/90",
                "transition-all duration-200 shadow-sm disabled:opacity-60"
              )}
              onClick={handleVoteSubmit}
              disabled={isSubmitting || selectedOptions.length === 0}
            >
              {isSubmitting ? (
                <span className="flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  투표 중...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4" />
                  투표하기
                </span>
              )}
            </Button>
          )}
        </div>

        {/* 항목 추가 폼 */}
        {voteData.allow_add_option && !isExpired && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-8">
            <h3 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
              <Plus className="w-4 h-4 text-brand-green" />
              새로운 항목 추가하기
            </h3>
            <form onSubmit={handleAddOption} className="flex gap-2">
              <Input
                placeholder="추가할 후보지 이름을 입력하세요"
                value={newOptionTitle}
                onChange={(e) => setNewOptionTitle(e.target.value)}
                disabled={isAddingOption}
                className={cn(
                  "flex-grow !h-[46px] border border-gray-200 rounded-md bg-gray-50/50",
                  "text-sm transition-colors outline-none",
                  "focus:outline-none focus:border-brand-green focus:ring-0 focus:bg-white"
                )}
              />
              <Button 
                type="submit" 
                disabled={isAddingOption || !newOptionTitle.trim()}
                className="!h-[46px] rounded-md bg-gray-800 hover:bg-gray-700 text-white font-medium"
              >
                {isAddingOption ? <Loader2 className="w-4 h-4 animate-spin" /> : "추가"}
              </Button>
            </form>
          </div>
        )}
        
      </div>
    </main>
  );
}
