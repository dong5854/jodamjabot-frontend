"use client";

import { useEffect, useState } from "react";
import { cafeService } from "@/features/board/services/cafeService";
import { userService } from "@/services/api/userService";
import { MOCK_MODE } from "@/config/mockConfig";

/**
 * 카페 메뉴 자동 생성 → 투표 생성 흐름을 관리하는 커스텀 훅.
 *
 * 단계(step):
 * - "input": 카페 이름 입력 단계
 * - "preview": 자동 생성된 카페 메뉴 확인 + 투표 설정 입력 단계
 * - "done": 투표 생성 완료 단계
 *
 * @returns {{
 *   step: "input" | "preview" | "done",
 *   cafe: import("@/features/board/services/cafeService").CafeResponse | null,
 *   vote: import("@/features/board/services/cafeService").VoteResponse | null,
 *   isGeneratingCafe: boolean,
 *   isCreatingVote: boolean,
 *   error: string | null,
 *   generateCafe: (name: string) => Promise<void>,
 *   addMenuItem: (payload: {
 *     name: string,
 *     price?: number | null,
 *     description?: string | null,
 *     category?: string | null,
 *   }) => Promise<void>,
 *   deleteMenuItem: (menuId: number) => Promise<void>,
 *   createVote: (settings: {
 *     title: string,
 *     end_date: string,
 *     is_anonymous: boolean,
 *     allow_add_option: boolean,
 *     allow_multiple_choice: boolean,
 *     category?: string | null,
 *   }) => Promise<void>,
 *   reset: () => void,
 * }}
 */
export function useGenerateCafeVote() {
  const [step, setStep] = useState("input");
  const [cafe, setCafe] = useState(null);
  const [vote, setVote] = useState(null);
  const [isGeneratingCafe, setIsGeneratingCafe] = useState(false);
  const [isCreatingVote, setIsCreatingVote] = useState(false);
  const [error, setError] = useState(null);
  const [eligibleUsers, setEligibleUsers] = useState([]);

  // preview 단계 진입 시 참여자 후보 사용자 목록을 한 번만 가져옴
  useEffect(() => {
    if (step !== "preview" || eligibleUsers.length > 0) return;
    let cancelled = false;
    (async () => {
      try {
        const list = await cafeService.fetchEligibleUsers();
        if (!cancelled) setEligibleUsers(list);
      } catch (err) {
        // 조회 실패 시 빈 목록 유지 → UI는 "참여자 제한 없음" 으로 동작
        console.warn("[useGenerateCafeVote] eligible users fetch failed:", err);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [step, eligibleUsers.length]);

  const generateCafe = async (name) => {
    if (!name?.trim()) {
      setError("카페 이름을 입력해 주세요.");
      return;
    }
    setIsGeneratingCafe(true);
    setError(null);
    try {
      const result = await cafeService.autoGenerateCafe({ name: name.trim() });
      setCafe(result);
      setStep("preview");
    } catch (err) {
      setError(err?.message || "카페 자동 생성 중 오류가 발생했습니다.");
    } finally {
      setIsGeneratingCafe(false);
    }
  };

  const addMenuItem = async (payload) => {
    if (!cafe?.id) {
      setError("먼저 카페를 자동 생성해 주세요.");
      return;
    }
    if (!payload?.name?.trim()) {
      setError("메뉴 이름을 입력해 주세요.");
      return;
    }
    setError(null);
    try {
      const created = await cafeService.addMenuItem(cafe.id, {
        name: payload.name.trim(),
        price: payload.price ?? null,
        description: payload.description?.trim() || null,
        category: payload.category || null,
      });
      setCafe((prev) =>
        prev ? { ...prev, menu_items: [...prev.menu_items, created] } : prev
      );
    } catch (err) {
      setError(err?.message || "메뉴 추가 중 오류가 발생했습니다.");
    }
  };

  const deleteMenuItem = async (menuId) => {
    if (!cafe?.id) return;
    setError(null);
    try {
      await cafeService.deleteMenuItem(cafe.id, menuId);
      setCafe((prev) =>
        prev
          ? { ...prev, menu_items: prev.menu_items.filter((m) => m.id !== menuId) }
          : prev
      );
    } catch (err) {
      setError(err?.message || "메뉴 삭제 중 오류가 발생했습니다.");
    }
  };

  const createVote = async (settings) => {
    if (!cafe?.id) {
      setError("먼저 카페를 자동 생성해 주세요.");
      return;
    }
    setIsCreatingVote(true);
    setError(null);
    try {
      const creatorId = await resolveCreatorId();
      const payload = {
        title: settings.title,
        end_date: new Date(settings.end_date).toISOString(),
        is_anonymous: !!settings.is_anonymous,
        allow_add_option: !!settings.allow_add_option,
        allow_multiple_choice: !!settings.allow_multiple_choice,
        creator_id: creatorId,
        event_id: null,
        category: settings.category || null,
        // 백엔드는 미지원이지만 mock 흐름에서 화이트리스트로 사용된다 (MOCK_MODE 한정).
        // 식별자는 username 문자열 — UserContext.userId / voteService 가 모두 username 을 사용.
        participant_ids: Array.isArray(settings.participant_ids)
          ? settings.participant_ids
          : [],
      };
      const result = await cafeService.createVoteFromCafe(cafe.id, payload, { cafe });
      setVote(result);
      setStep("done");
    } catch (err) {
      setError(err?.message || "투표 생성 중 오류가 발생했습니다.");
    } finally {
      setIsCreatingVote(false);
    }
  };

  const reset = () => {
    setStep("input");
    setCafe(null);
    setVote(null);
    setError(null);
  };

  return {
    step,
    cafe,
    vote,
    eligibleUsers,
    isGeneratingCafe,
    isCreatingVote,
    error,
    generateCafe,
    addMenuItem,
    deleteMenuItem,
    createVote,
    reset,
  };
}

/**
 * 투표 생성 시 백엔드가 요구하는 numeric `creator_id`를 결정합니다.
 *
 * MOCK_MODE에서는 별도 API 호출 없이 임의 ID(1)를 사용합니다.
 * 실제 환경에서는 /users/me 응답의 `id`를 사용합니다.
 * @returns {Promise<number>}
 */
async function resolveCreatorId() {
  if (MOCK_MODE) return 1;
  const me = await userService.fetchUserInfo();
  if (!me?.id) {
    throw new Error("로그인 사용자 정보를 확인할 수 없습니다.");
  }
  return me.id;
}
