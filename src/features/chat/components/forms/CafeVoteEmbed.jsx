"use client";

import { useEffect, useRef } from "react";
import { useGenerateCafeVote } from "@/features/board/hooks/useGenerateCafeVote";
import {
  CafeInputCard,
  PreviewSection,
  SuccessCard,
} from "@/features/board/components/CafeVoteGenerator";
import { useUser } from "@/context/UserContext";
import { cn } from "@/lib/utils";
import { Lock } from "lucide-react";

const ALLOWED_ROLES = ["CULTURE_MANAGER", "ADMIN"];

/**
 * 채팅 OptionView 의 cafe_vote 테마 전용 임베드 컴포넌트.
 *
 * `useGenerateCafeVote` 훅과 `CafeVoteGenerator` 의 단계별 헬퍼 컴포넌트를 그대로
 * 재사용하되, OptionView 의 폼 영역에 맞게 외곽 wrapper 를 단순화하고 단계 전이
 * 시점에 `onMessage("assistant", ...)` 콜백을 호출해 채팅창에 진행 상태를
 * 표시한다.
 *
 * @param {{
 *   onMessage?: (role: "assistant" | "user", content: string) => void,
 *   className?: string,
 * }} props
 */
export function CafeVoteEmbed({ onMessage, className }) {
  const { userRole, isLoading: userLoading } = useUser();
  const {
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
  } = useGenerateCafeVote();

  const previousStepRef = useRef(step);

  useEffect(() => {
    if (!onMessage) {
      previousStepRef.current = step;
      return;
    }
    if (previousStepRef.current === step) return;

    if (step === "preview" && cafe) {
      onMessage(
        "assistant",
        `${cafe.name} 의 메뉴 ${cafe.menu_items.length}개를 자동으로 가져왔어요. 메뉴를 확인하고 투표 옵션을 설정해 주세요.`
      );
    } else if (step === "done" && vote) {
      onMessage(
        "assistant",
        `✅ 카페 메뉴 투표가 시작됐어요! 투표 ID: ${vote.id}\n/vote/${vote.id} 에서 결과를 확인할 수 있어요.`
      );
    }

    previousStepRef.current = step;
  }, [step, cafe, vote, onMessage]);

  if (userLoading) {
    return (
      <div className="text-sm text-gray-400 text-center py-10">
        권한을 확인하는 중입니다...
      </div>
    );
  }

  if (!ALLOWED_ROLES.includes(userRole)) {
    return (
      <div className="flex items-start gap-3 px-4 py-3 rounded-md border border-amber-200 bg-amber-50 text-sm text-amber-700">
        <Lock className="w-4 h-4 mt-0.5 shrink-0" />
        <p>
          조직문화 담당자(또는 관리자) 권한이 있어야 카페 메뉴 투표를 만들 수 있어요.
        </p>
      </div>
    );
  }

  return (
    <div className={cn("w-full space-y-4", className)}>
      {error && (
        <div
          role="alert"
          className="px-4 py-3 rounded-md border border-red-200 bg-red-50 text-sm text-red-600"
        >
          {error}
        </div>
      )}

      {step === "input" && (
        <CafeInputCard isLoading={isGeneratingCafe} onSubmit={generateCafe} />
      )}

      {step === "preview" && cafe && (
        <PreviewSection
          cafe={cafe}
          eligibleUsers={eligibleUsers}
          isCreatingVote={isCreatingVote}
          onCreateVote={createVote}
          onAddMenuItem={addMenuItem}
          onDeleteMenuItem={deleteMenuItem}
          onReset={reset}
        />
      )}

      {step === "done" && vote && (
        <SuccessCard vote={vote} cafe={cafe} onReset={reset} />
      )}
    </div>
  );
}

export const cafeVoteEmbedConfig = {
  greeting:
    "카페 메뉴 투표를 자동으로 만들어 드릴게요. 매장 이름을 입력하면 메뉴를 자동으로 채우고, 메뉴/참여자/옵션을 자유롭게 조정한 뒤 투표를 시작할 수 있어요.",
  embed: true,
};
