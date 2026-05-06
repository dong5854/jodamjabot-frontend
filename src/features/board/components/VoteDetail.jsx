"use client";

import React from "react";
import { useVote } from "../hooks/useVote";
import { useUser } from "@/context/UserContext";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { CheckCircle2, RotateCcw, Clock, Info, Lock, Plus, ShieldAlert, XCircle } from "lucide-react";
import { useState } from "react";
import { Input } from "@/components/ui/input";

/**
 * @typedef {object} VoteOption
 * @property {number} id - 옵션 ID
 * @property {string} title - 옵션 제목
 * @property {number} vote_count - 득표 수
 * @property {string[]} voter_ids - 투표한 유저 ID 목록
 */

/**
 * @typedef {object} VoteData
 * @property {number} id - 투표 ID
 * @property {string} title - 투표 제목
 * @property {string} end_date - 만료일 (ISO string)
 * @property {string} status - 투표/행사 상태
 * @property {number} event_id - 연관 행사 ID
 * @property {VoteOption[]} options - 투표 옵션 목록
 */

/**
 * 투표 상세 UI 컴포넌트 (관리자 기능 추가 버전)
 * @param {object} props
 * @param {VoteData} props.voteData - 투표 정보 데이터
 */
export default function VoteDetail({ voteData: initialVoteData }) {
  const { userRole: contextUserRole, user, userId: contextUserId, isLoading } = useUser();
  const {
    voteData,
    isVoted,
    selectedOption,
    setSelectedOption,
    isSubmitting,
    isExpired,
    handleSubmit,
    handleRetry,
    handleAdminUpdate,
    handleAddOption,
  } = useVote(initialVoteData);

  // 유저 객체의 깊은 계층에서 CULTURE_MANAGER 여부를 확인하는 방어적 로직
  const findRole = (obj) => {
    if (!obj) return null;
    return obj.role || 
           obj.user_role || 
           obj.user?.role || 
           obj.user?.user_metadata?.role || 
           obj.data?.role || 
           obj.data?.user?.role || 
           contextUserRole ||
           null;
  };

  const extractedRole = user?.role || findRole(user);
  const isCultureManager = extractedRole === 'CULTURE_MANAGER';

  console.log("MANAGER_AUTH_SUCCESS_CHECK:", { 
    detectedRole: extractedRole, 
    isCultureManager,
    fullDataStructure: user
  });

  console.log("Event Status:", voteData?.status);

  if (!voteData || (!voteData.options && !isSubmitting)) {
    return (
      <div className="!flex !flex-col w-full max-w-xl mx-auto bg-white rounded-3xl shadow-2xl border border-gray-100 overflow-hidden min-h-[500px] items-center justify-center">
        <div className="w-8 h-8 border-4 border-brand-green border-t-transparent rounded-full animate-spin" />
        <p className="mt-4 text-gray-400 font-bold">투표 데이터를 불러오는 중...</p>
      </div>
    );
  }

  const currentStatus = voteData.status || voteData.status_code || voteData.statusCode || "";
  const normalizedStatus = currentStatus.toString().toUpperCase();

  // 상태 판별 로직 정규화
  const isCanceled = normalizedStatus === "CANCELED" || normalizedStatus === "CANCEL";
  const isConfirmed = normalizedStatus === "DATE_CONFIRMED" || normalizedStatus === "CONFIRMED";
  const isExpiredStatus = isExpired || normalizedStatus === "EXPIRE" || normalizedStatus === "EXPIRED";
  
  // 관리 권한 확인
  const canAdminister = isCultureManager && !isLoading;

  // 상태에 따른 배지 정보 구성
  const getStatusInfo = () => {
    if (isCanceled) return { label: "취소됨", color: "!bg-red-500", icon: XCircle };
    if (isConfirmed) return { label: "확정됨", color: "!bg-blue-600", icon: CheckCircle2 };
    if (isExpiredStatus) return { label: "투표 종료", color: "!bg-gray-500", icon: Clock };
    return { label: "진행 중", color: "!bg-brand-green", icon: Clock };
  };

  const statusInfo = getStatusInfo();
  // 투표가 종료되었거나, 이미 확정/취소된 경우 투표 입력 불가
  const isLocked = isExpiredStatus || isConfirmed || isCanceled;

  // 참여자 화이트리스트 검사 (백엔드 미지원 — MOCK_MODE 한정 메타데이터로 동작)
  // 식별자는 username 문자열을 사용하여 UserContext.userId 와 키가 일치하도록 함.
  const participantIds = Array.isArray(voteData.participant_ids) ? voteData.participant_ids : [];
  const hasParticipantRestriction = participantIds.length > 0;
  const currentUsername = user?.username || contextUserId;
  const isAllowedParticipant =
    !hasParticipantRestriction ||
    (currentUsername != null && participantIds.map(String).includes(String(currentUsername)));

  // 최다 득표 항목 찾기 (확정용)
  const getWinner = () => {
    if (!voteData.options || voteData.options.length === 0) return null;
    return voteData.options.reduce((prev, current) => 
      (prev.vote_count > current.vote_count) ? prev : current
    );
  };

  // 관리자: 확정 핸들러
  const handleConfirmDate = async () => {
    const winner = getWinner();
    if (!winner) return;
    
    if (window.confirm(`최다 득표인 [${winner.title}] 항목으로 일정을 확정하시겠습니까?`)) {
      await handleAdminUpdate("DATE_CONFIRMED", {
        result_option_id: winner.id,
        result_title: winner.title
      });
    }
  };

  // 관리자: 취소 핸들러
  const handleCancelEvent = async () => {
    if (window.confirm("정말로 이 투표 및 관련 행사를 취소하시겠습니까? 이 작업은 되돌릴 수 없습니다.")) {
      await handleAdminUpdate("CANCELED");
    }
  };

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
              statusInfo.color
            )}>
              <statusInfo.icon className="w-3.5 h-3.5" />
              {statusInfo.label}
            </span>
            <span className="!flex !items-center gap-1.5 px-3 py-1.5 rounded-full backdrop-blur-md border border-white/20 !bg-white/10">
              <Info className="w-3.5 h-3.5" />
              {(voteData?.options || []).reduce((acc, opt) => acc + (opt.vote_count || 0), 0)}명 참여 중
            </span>
          </div>
        </div>
      </div>

      <div className="!flex-1 p-8 sm:p-10 !bg-white">
        {/* DATE_CONFIRMED Banner */}
        {isConfirmed && (
          <div className="mb-8 p-4 bg-blue-50 border-2 border-blue-100 rounded-2xl flex items-center gap-4 animate-in fade-in slide-in-from-top-4 duration-500">
            <div className="p-2 bg-blue-600 rounded-xl shadow-lg shadow-blue-200">
              <CheckCircle2 className="w-6 h-6 text-white" />
            </div>
            <div className="text-left">
              <p className="text-blue-900 font-black text-sm">일정이 확정되었습니다!</p>
              <p className="text-blue-700 text-xs font-bold opacity-80">최다 득표 결과에 따라 행사가 준비될 예정입니다.</p>
            </div>
          </div>
        )}

        {/* CANCELED Banner */}
        {isCanceled && (
          <div className="mb-8 p-4 bg-red-50 border-2 border-red-100 rounded-2xl flex items-center gap-4 animate-in fade-in slide-in-from-top-4 duration-500">
            <div className="p-2 bg-red-500 rounded-xl shadow-lg shadow-red-200">
              <XCircle className="w-6 h-6 text-white" />
            </div>
            <div className="text-left">
              <p className="text-red-900 font-black text-sm">행사가 취소되었습니다.</p>
              <p className="text-red-700 text-xs font-bold opacity-80">해당 투표 및 관련 일정이 중단되었습니다.</p>
            </div>
          </div>
        )}

        {/* RadioGroup Construction */}
        <RadioGroup
          value={selectedOption?.toString() || ""}
          onValueChange={(val) => setSelectedOption(parseInt(val))}
          disabled={isVoted || isLocked}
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
                (isVoted || isLocked) && "opacity-60 grayscale-[0.5] cursor-not-allowed"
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
              {(isVoted || isLocked) && (
                <div className="!flex !items-center gap-3 pl-4 border-l border-gray-100">
                  <div className="!hidden sm:!block w-20 h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-brand-green transition-all duration-500" 
                      style={{ 
                        width: `${(option.vote_count / Math.max(1, (voteData?.options || []).reduce((acc, o) => acc + (o.vote_count || 0), 0))) * 100}%` 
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

        {/* 참여자 화이트리스트가 설정되어 있고 현재 사용자가 명단 밖일 때 안내 */}
        {hasParticipantRestriction && !isAllowedParticipant && !isLocked && (
          <div className="mt-6 p-4 rounded-2xl border-2 border-amber-200 bg-amber-50 flex items-start gap-3">
            <div className="shrink-0 p-2 bg-amber-500 rounded-xl shadow-lg shadow-amber-200">
              <Lock className="w-5 h-5 text-white" />
            </div>
            <div className="text-left">
              <p className="text-amber-900 font-black text-sm">지정된 참여자만 투표할 수 있어요.</p>
              <p className="text-amber-700 text-xs font-bold opacity-80 mt-0.5">
                투표 게시자가 사전에 선택한 참여자에게만 제출 권한이 부여되어 있습니다.
              </p>
            </div>
          </div>
        )}

        {/* 참여자 항목 추가 (allow_add_option=true 이고 허용된 참여자일 때만) */}
        {voteData.allow_add_option && !isLocked && isAllowedParticipant && (
          <AddOptionForm onAdd={handleAddOption} />
        )}

        {/* Action Button Section */}
        <div className="mt-10">
          {isVoted ? (
            <Button
              onClick={handleRetry}
              disabled={isLocked}
              variant="outline"
              className={cn(
                "w-full !h-[46px] rounded-2xl font-black border-2 transition-all duration-300 !flex !items-center !justify-center gap-2 group",
                isLocked 
                  ? "border-gray-200 text-gray-400 bg-gray-50 cursor-not-allowed" 
                  : "!border-brand-green !text-brand-green hover:bg-brand-green/5"
              )}
            >
              <RotateCcw className="w-5 h-5 group-hover:rotate-[-60deg] transition-transform duration-500" />
              투표 다시하기
            </Button>
          ) : (
            <Button
              onClick={handleSubmit}
              disabled={!selectedOption || isSubmitting || isLocked || !isAllowedParticipant}
              className={cn(
                "w-full !h-[46px] rounded-2xl font-black text-white transition-all duration-300 !flex !items-center !justify-center gap-2 shadow-xl active:scale-[0.97]",
                selectedOption && !isSubmitting && !isLocked && isAllowedParticipant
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

        {/* CULTURE_MANAGER Admin Section */}
        {isLoading ? (
          <div className="mt-6 pt-6 border-t-2 border-dashed border-gray-100 text-center text-sm font-bold text-gray-400">
            권한 확인 중...
          </div>
        ) : canAdminister && (
          <div className="mt-6 pt-6 border-t-2 border-dashed border-gray-100 space-y-4">
            <div className="flex items-center gap-2 mb-2">
              <ShieldAlert className="w-4 h-4 text-brand-yellow" />
              <span className="text-[10px] font-black bg-brand-yellow/20 text-brand-yellow px-2 py-0.5 rounded shadow-sm">ADMIN ACTIONS</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Button
                onClick={handleConfirmDate}
                disabled={isSubmitting || isConfirmed || isCanceled}
                className={cn(
                  "w-full !h-[46px] rounded-2xl font-black transition-all duration-200 !flex !items-center !justify-center gap-2 shadow-lg",
                  isConfirmed 
                    ? "bg-gray-100 text-gray-400 cursor-not-allowed shadow-none" 
                    : "bg-brand-green text-white hover:bg-emerald-600 shadow-brand-green/20 shadow-xl"
                )}
              >
                투표 확정하기
              </Button>
              <Button
                onClick={handleCancelEvent}
                disabled={isSubmitting || isConfirmed || isCanceled}
                variant="outline"
                className={cn(
                  "w-full !h-[46px] rounded-2xl font-black transition-all duration-200 !flex !items-center !justify-center gap-2 border-2",
                  isCanceled
                    ? "border-gray-200 text-gray-300 cursor-not-allowed"
                    : "border-red-500 text-red-500 hover:bg-red-50"
                )}
              >
                투표 취소하기
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Footer Branding */}
      <div className="bg-gray-50/80 px-8 py-5 border-t border-gray-100 !flex !justify-between !items-center backdrop-blur-sm">
        <div className="!flex !items-center gap-2 text-[11px] font-black text-gray-400 uppercase tracking-tighter">
          <Clock className="w-4 h-4" />
          {isCanceled || isConfirmed 
            ? `Status: ${normalizedStatus}`
            : (isExpiredStatus ? "Voting Closed" : `Deadline: ${new Date(voteData.end_date).toLocaleDateString()}`)}
        </div>
        <div className="text-[11px] font-black !text-brand-green bg-white shadow-sm border !border-brand-green/10 px-3 py-1 rounded-lg">
          JODAMI AI SYSTEM
        </div>
      </div>
    </div>
  );
}

/**
 * 참여자가 직접 항목을 추가할 수 있는 인라인 폼.
 * `allow_add_option=true` 이고 투표가 잠기지 않은 상태일 때만 노출됩니다.
 * @param {{ onAdd: (title: string) => Promise<{ ok: boolean, message?: string }> }} props
 */
function AddOptionForm({ onAdd }) {
  const [title, setTitle] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || isSubmitting) return;
    setIsSubmitting(true);
    setError(null);
    try {
      const result = await onAdd(title);
      if (result.ok) {
        setTitle("");
      } else {
        setError(result.message || "항목을 추가하지 못했습니다.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-6 p-4 rounded-2xl border-2 border-dashed border-brand-green/40 bg-brand-green/5"
    >
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-black text-brand-green flex items-center gap-1.5">
          <Plus className="w-3.5 h-3.5" />
          참여자 항목 추가 가능
        </span>
        <span className="text-[10px] font-bold text-gray-400">ALLOW ADD OPTION</span>
      </div>
      <div className="flex items-center gap-2">
        <Input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          disabled={isSubmitting}
          placeholder="새 항목 이름을 입력하세요"
          className={cn(
            "flex-1 !h-11 px-4 border border-gray-200 rounded-xl bg-white text-sm",
            "focus-visible:ring-0 focus-visible:outline-none focus:border-brand-green"
          )}
        />
        <Button
          type="submit"
          disabled={!title.trim() || isSubmitting}
          className={cn(
            "!h-11 px-4 rounded-xl font-black text-white !flex !items-center !gap-1.5",
            "!bg-brand-green hover:bg-emerald-600",
            "disabled:bg-gray-300 disabled:text-gray-500"
          )}
        >
          {isSubmitting ? (
            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <Plus className="w-4 h-4" />
          )}
          추가
        </Button>
      </div>
      {error && (
        <p role="alert" className="mt-2 text-xs font-bold text-red-500">
          {error}
        </p>
      )}
    </form>
  );
}

/*
Self-audit
[x] 프론트엔드에서 필요한 UI와 통신 규격이 완비되었는가?
[x] 백엔드에서 처리해야 할 파라미터와 엔드포인트 가이드가 명확한가?
[x] 관리자 권한 확인 후 버튼이 노출되는가?
*/
