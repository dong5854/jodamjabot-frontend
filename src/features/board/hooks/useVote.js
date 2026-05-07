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
      // ignore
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
      alert(error.message || "네트워크 오류가 발생했습니다.");
    } finally {
      setIsSubmitting(false);
    }
  }, [voteData?.id, selectedOption, isSubmitting, isExpired, isAuthenticated, userId, refreshVoteData]);

  /**
   * 이벤트 상태 업데이트 (관리자용)
   */
  const handleAdminUpdate = useCallback(async (status, data = {}) => {
    if (!voteData?.event_id) {
      alert("연관된 행사 정보를 찾을 수 없습니다.");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await voteService.updateEventStatus(voteData.event_id, status, data);
      console.log("Server Response:", response);
      
      if (response.status === "success") {
        // 백엔드 최신 응답으로 덮어씌워 UI 리렌더링 즉시 트리거
        if (response.data) {
          const updatedData = { 
            ...response.data, 
            status: response.data.status || response.data.status_code || response.data.statusCode || status 
          };
          console.log("DEBUG - Server Raw Data:", response.data);
          console.log("DEBUG - Mapped Status:", updatedData.status);
          setVoteData(prev => ({ ...prev, ...updatedData }));
        } else {
          setVoteData(prev => {
            const nextState = { ...prev, status };
            console.log("Mapped Status (Fallback):", nextState.status);
            return nextState;
          });
        }
        alert(status === "CANCELED" ? "행사가 성공적으로 취소되었습니다." : "행사가 성공적으로 확정되었습니다.");
      } else {
        alert(response.message || "상태 업데이트에 실패했습니다.");
      }
    } catch (error) {
      console.error("Admin Update Error:", error.response?.data || error.message);
      
      const serverMessage = error.response?.data?.message || error.response?.data?.detail;
      
      if (error.response?.status === 401 || error.message.includes("인증이 만료")) {
        alert("관리자 권한이 만료되었습니다. 다시 로그인하거나 권한을 확인해주세요.");
      } else if (serverMessage) {
        alert(`상태 업데이트 실패: ${serverMessage}`);
      } else {
        alert(error.message || "상태 업데이트 중 예상치 못한 오류가 발생했습니다.");
      }
    } finally {
      setIsSubmitting(false);
    }
  }, [voteData?.event_id]);

  /**
   * 투표 다시하기
   */
  const handleRetry = useCallback(() => {
    setIsVoted(false);
    setSelectedOption(null);
  }, []);

  /**
   * 항목 추가 처리 (allow_add_option=true 일 때만 노출)
   * @param {string} title
   * @returns {Promise<{ ok: boolean, message?: string }>}
   */
  const handleAddOption = useCallback(async (title) => {
    if (!isAuthenticated) {
      return { ok: false, message: "로그인이 필요한 서비스입니다." };
    }
    if (!voteData?.id || !title?.trim()) {
      return { ok: false, message: "추가할 항목 이름을 입력해 주세요." };
    }

    try {
      const adderId = Number.isFinite(Number(userId)) ? Number(userId) : 1;
      const response = await voteService.addOption(voteData.id, {
        adder_id: adderId,
        title: title.trim(),
      });
      if (response.status === "success" && response.data) {
        setVoteData((prev) => ({ ...prev, ...response.data }));
        return { ok: true };
      }
      return { ok: false, message: response.message || "항목 추가에 실패했습니다." };
    } catch (error) {
      return { ok: false, message: error?.message || "항목 추가 중 오류가 발생했습니다." };
    }
  }, [voteData?.id, isAuthenticated, userId]);

  return {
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
    refreshVoteData,
    setVoteData
  };
}
