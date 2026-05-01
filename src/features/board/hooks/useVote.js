"use client";

import { useState, useCallback, useMemo, useEffect } from "react";
import { voteService } from "../services/voteService";
import { useUser } from "@/context/UserContext";

/**
 * 투표 비즈니스 로직을 처리하는 커스텀 훅
 * @param {object} voteData - 초기 투표 데이터
 */
export function useVote(initialVoteData) {
  const { userId, isAuthenticated } = useUser();
  const [voteData, setVoteData] = useState(initialVoteData);
  const [isVoted, setIsVoted] = useState(false);
  const [selectedOption, setSelectedOption] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // 초기 로드 및 voteData 변경 시 상태 동기화
  useEffect(() => {
    if (initialVoteData) {
      setVoteData(initialVoteData);
    }
  }, [initialVoteData]);

  // 사용자의 투표 여부 확인
  useEffect(() => {
    if (isAuthenticated && userId && voteData?.options) {
      const votedOption = voteData.options.find(option => 
        option.voter_ids?.map(id => id.toString()).includes(userId.toString())
      );
      if (votedOption) {
        setIsVoted(true);
        setSelectedOption(votedOption.id);
      }
    }
  }, [isAuthenticated, userId, voteData]);

  // 투표 만료 여부 확인
  const isExpired = useMemo(() => {
    if (!voteData?.end_date) return false;
    const endDate = new Date(voteData.end_date);
    return endDate < new Date();
  }, [voteData?.end_date]);

  /**
   * 최신 투표 데이터 가져오기 및 상태 갱신
   */
  const refreshVoteData = useCallback(async () => {
    if (!voteData?.id) return;
    try {
      const response = await voteService.getVote(voteData.id);
      if (response.status === "success") {
        setVoteData(response.data);
      }
    } catch (error) {
      console.error("[useVote] refreshVoteData error:", error);
    }
  }, [voteData?.id]);

  /**
   * 투표 제출 처리
   */
  const handleSubmit = useCallback(async () => {
    if (!isAuthenticated) {
      alert("로그인이 필요한 서비스입니다.");
      return;
    }
    if (!selectedOption || isSubmitting || isExpired) return;

    setIsSubmitting(true);
    try {
      const response = await voteService.submitVote(voteData.id, selectedOption, userId);
      
      if (response.status === "success") {
        setIsVoted(true);
        // 제출 성공 후 최신 데이터 즉시 반영
        await refreshVoteData();
      } else {
        alert(response.message || "투표 처리에 실패했습니다.");
      }
    } catch (error) {
      console.error("[useVote] submission error:", error);
      alert(error.message || "네트워크 오류가 발생했습니다.");
    } finally {
      setIsSubmitting(false);
    }
  }, [voteData?.id, selectedOption, isSubmitting, isExpired, isAuthenticated, userId, refreshVoteData]);

  /**
   * 투표 다시하기 (상태 토글)
   */
  const handleRetry = useCallback(() => {
    setIsVoted(false);
  }, []);

  return {
    voteData, // 로컬에서 관리되는 최신 데이터 반환
    isVoted,
    selectedOption,
    setSelectedOption,
    isSubmitting,
    isExpired,
    handleSubmit,
    handleRetry
  };
}
