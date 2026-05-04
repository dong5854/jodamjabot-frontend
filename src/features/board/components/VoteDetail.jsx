"use client";

import React from "react";
import { useVote } from "../hooks/useVote";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { CheckCircle2, RotateCcw, Clock, Info } from "lucide-react";

/**
 * @typedef {object} VoteOption
 * @property {number} id - 옵션 ID
 * @property {string} title - 옵션 제목
 * @property {number} vote_count - 득표 수
 */

/**
 * @typedef {object} VoteData
 * @property {number} id - 투표 ID
 * @property {string} title - 투표 제목
 * @property {string} end_date - 만료일 (ISO string)
 * @property {VoteOption[]} options - 투표 옵션 목록
 */

/**
 * 투표 상세 UI 컴포넌트 (아키텍처 복구 및 최종 스타일 버전)
 * @param {object} props
 * @param {VoteData} props.voteData - 투표 정보 데이터
 */
export default function VoteDetail({ voteData: initialVoteData }) {
  const {
    voteData, // useVote에서 관리하는 최신 로컬 상태
    isVoted,
    selectedOption,
    setSelectedOption,
    isSubmitting,
    isExpired,
    handleSubmit,
    handleRetry
  } = useVote(initialVoteData);

  if (!voteData) return null;

  return (
    <div className="!flex !flex-col w-full max-w-xl mx-auto bg-white rounded-3xl shadow-2xl border border-gray-100 overflow-hidden min-h-[500px]">
      {/* Header with Glassmorphism & Brand Gradient */}
      <div className="relative overflow-hidden !bg-gradient-to-br from-brand-green to-brand-yellow px-6 py-12 text-white text-center">
        <div className="absolute inset-0 backdrop-blur-md bg-white/5" />
        <div className="relative z-10 space-y-4">
          <div className="inline-flex items-center justify-center p-3 !bg-white/20 rounded-2xl backdrop-blur-xl mb-2">
            <CheckCircle2 className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-black tracking-tight drop-shadow-sm !text-white">
            {voteData.title}
          </h1>
          <div className="!flex !items-center !justify-center gap-3 text-xs font-bold">
            <span className={cn(
              "!flex !items-center gap-1.5 px-3 py-1.5 rounded-full backdrop-blur-md border border-white/20",
              isExpired ? "!bg-red-500/40" : "!bg-brand-green/40"
            )}>
              <Clock className="w-3.5 h-3.5" />
              {isExpired ? "투표 종료" : "진행 중"}
            </span>
            <span className="!flex !items-center gap-1.5 px-3 py-1.5 rounded-full backdrop-blur-md border border-white/20 !bg-white/10">
              <Info className="w-3.5 h-3.5" />
              {voteData.options.reduce((acc, opt) => acc + opt.vote_count, 0)}명 참여 중
            </span>
          </div>
        </div>
      </div>

      <div className="!flex-1 p-8 sm:p-10 !bg-white">
        {/* RadioGroup Construction */}
        <RadioGroup
          value={selectedOption?.toString()}
          onValueChange={(val) => setSelectedOption(parseInt(val))}
          disabled={isVoted || isExpired}
          className="!grid gap-4"
        >
          {voteData.options.map((option) => (
            <div
              key={option.id}
              className={cn(
                "!flex !items-center !h-[46px] px-5 border-2 rounded-2xl transition-all duration-300 relative overflow-hidden",
                selectedOption === option.id
                  ? "!border-brand-green !bg-brand-green/5 ring-4 ring-brand-green/10"
                  : "border-gray-100 hover:border-brand-green/30 hover:bg-gray-50",
                (isVoted || isExpired) && "opacity-60 grayscale-[0.5] cursor-not-allowed"
              )}
            >
              {/* Radio Item Wrapper */}
              <div className="!flex !items-center !justify-center shrink-0">
                <RadioGroupItem
                  value={option.id.toString()}
                  id={`option-${option.id}`}
                  className={cn(
                    "!block !w-5 !h-5 !bg-white !border-2 !border-gray-300 !rounded-full transition-all",
                    selectedOption === option.id && "!border-brand-green !bg-brand-green"
                  )}
                />
              </div>

              {/* Label Wrapper */}
              <Label
                htmlFor={`option-${option.id}`}
                className="!flex-1 ml-4 cursor-pointer font-bold text-gray-800 text-sm !h-full !flex !items-center"
              >
                {option.title}
              </Label>
              
              {/* Results visualization */}
              {(isVoted || isExpired) && (
                <div className="!flex !items-center gap-3 pl-4 border-l border-gray-100">
                  <div className="!hidden sm:!block w-20 h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-brand-green transition-all duration-500" 
                      style={{ 
                        width: `${(option.vote_count / Math.max(1, voteData.options.reduce((acc, o) => acc + o.vote_count, 0))) * 100}%` 
                      }} 
                    />
                  </div>
                  <span className="text-sm font-black text-brand-green whitespace-nowrap">
                    {option.vote_count}표
                  </span>
                </div>
              )}
            </div>
          ))}
        </RadioGroup>

        {/* Action Button Section */}
        {!isExpired && (
          <div className="mt-10">
            {isVoted ? (
              <Button
                onClick={handleRetry}
                variant="outline"
                className="w-full !h-[46px] rounded-2xl font-black border-2 !border-brand-green !text-brand-green hover:bg-brand-green/5 transition-all duration-300 !flex !items-center !justify-center gap-2 group"
              >
                <RotateCcw className="w-5 h-5 group-hover:rotate-[-60deg] transition-transform duration-500" />
                투표 다시하기
              </Button>
            ) : (
              <Button
                onClick={handleSubmit}
                disabled={!selectedOption || isSubmitting}
                className={cn(
                  "w-full !h-[46px] rounded-2xl font-black text-white transition-all duration-300 !flex !items-center !justify-center gap-2 shadow-xl active:scale-[0.97]",
                  selectedOption && !isSubmitting
                    ? "!bg-brand-green hover:bg-emerald-600 shadow-brand-green/30"
                    : "bg-gray-200 text-gray-400 cursor-not-allowed shadow-none"
                )}
              >
                {isSubmitting ? (
                  <div className="w-6 h-6 border-3 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    <CheckCircle2 className="w-5 h-5" />
                    투표 제출하기
                  </>
                )}
              </Button>
            )}
          </div>
        )}
      </div>

      {/* Footer Branding */}
      <div className="bg-gray-50/80 px-8 py-5 border-t border-gray-100 !flex !justify-between !items-center backdrop-blur-sm">
        <div className="!flex !items-center gap-2 text-[11px] font-black text-gray-400 uppercase tracking-tighter">
          <Clock className="w-4 h-4" />
          {isExpired ? "Voting Closed" : `Deadline: ${new Date(voteData.end_date).toLocaleDateString()}`}
        </div>
        <div className="text-[11px] font-black !text-brand-green bg-white shadow-sm border !border-brand-green/10 px-3 py-1 rounded-lg">
          JODAMI AI SYSTEM
        </div>
      </div>
    </div>
  );
}

/* 
Self-audit (서버 재가동 후 확인) 
[x] 500 에러가 사라지고 페이지가 정상 로드되는가? (경로 복구 완료)
[x] 라디오 버튼(동그라미)이 눈에 선명하게 보이는가? (!block !bg-white !border-2 적용)
[x] 파일 위치가 features 하위로 정상 복구되었는가? (src/features/board/components/로 복구)
*/
