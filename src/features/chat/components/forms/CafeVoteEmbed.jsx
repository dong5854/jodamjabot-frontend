"use client";

import { useEffect, useRef, useState } from "react";
import { useGenerateCafeVote } from "@/features/board/hooks/useGenerateCafeVote";
import { useUser } from "@/context/UserContext";
import { cn } from "@/lib/utils";
import { Lock, CheckCircle2, ArrowRight } from "lucide-react";
import { FormInput, FormMultiSelect } from "@/components/common/FormControls";
import { Button } from "@/components/ui/button";
import Link from "next/link";

const ALLOWED_ROLES = ["CULTURE_MANAGER", "ADMIN", "CHANGE_MANAGER"];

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
        `${cafe.name} 의 메뉴 ${cafe.menu_items.length}개를 자동으로 가져왔어요. 투표 제목과 참여자를 확인해 주세요.`
      );
    } else if (step === "done" && vote) {
      onMessage(
        "assistant",
        `✅ 카페 메뉴 투표가 시작됐어요! 투표 ID: ${vote.id}\n/board 에서 결과 확인 및 투표가 가능해요.`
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
        <p>조직문화 담당자(또는 관리자) 권한이 있어야 카페 메뉴 투표를 만들 수 있어요.</p>
      </div>
    );
  }

  return (
    <div className={cn("w-full", className)}>
      {error && (
        <div className="px-4 py-3 mb-4 rounded-md border border-red-200 bg-red-50 text-sm text-red-600">
          {error}
        </div>
      )}

      {step === "input" && (
        <FlatInput isLoading={isGeneratingCafe} onSubmit={generateCafe} />
      )}

      {step === "preview" && cafe && (
        <FlatPreview
          cafe={cafe}
          eligibleUsers={eligibleUsers}
          isCreatingVote={isCreatingVote}
          onCreateVote={createVote}
        />
      )}

      {step === "done" && vote && (
        <FlatSuccess vote={vote} cafe={cafe} onReset={reset} />
      )}
    </div>
  );
}

function FlatInput({ isLoading, onSubmit }) {
  const [name, setName] = useState("");
  return (
    <div className="space-y-4">
      <h3 className="text-sm font-extrabold text-gray-800 mb-3 flex items-center gap-2">
        <span className="w-1.5 h-1.5 rounded-full bg-brand-green block"></span>
        카페 메뉴 투표 만들기
      </h3>
      <FormInput
        label="매장 이름"
        name="cafe-name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="예: 메가커피 강남점, 스타벅스 판교점"
        disabled={isLoading}
      />
      <Button
        onClick={() => onSubmit(name)}
        disabled={isLoading || !name.trim()}
        className="w-full bg-brand-green hover:bg-brand-green/90 text-white"
      >
        {isLoading ? "메뉴 가져오는 중..." : "메뉴 자동 생성"}
      </Button>
    </div>
  );
}

function FlatPreview({ cafe, eligibleUsers, isCreatingVote, onCreateVote }) {
  const [form, setForm] = useState({
    title: `${cafe.name} 메뉴 투표`,
    participants: []
  });

  const participantOptions = (eligibleUsers || []).map((u) => ({
    value: u.username,
    label: u.group ? `${u.name || u.username} (${u.group})` : (u.name || u.username),
  }));

  return (
    <div className="space-y-4">
      <h3 className="text-sm font-extrabold text-gray-800 mb-3 flex items-center gap-2">
        <span className="w-1.5 h-1.5 rounded-full bg-brand-green block"></span>
        투표 옵션 설정
      </h3>
      <div className="text-sm text-gray-600 bg-gray-50 border border-gray-200 p-3 rounded-md">
        <strong>{cafe.name}</strong>에서 총 <strong>{cafe.menu_items.length}</strong>개의 메뉴를 가져왔습니다!
      </div>
      
      <FormInput
        label="투표 제목"
        name="title"
        value={form.title}
        onChange={(e) => setForm({ ...form, title: e.target.value })}
        disabled={isCreatingVote}
      />
      
      <FormMultiSelect
        label="참여 가능한 사용자"
        name="participants"
        value={form.participants}
        onChange={(e) => setForm({ ...form, participants: e.target.value })}
        options={participantOptions}
        disabled={isCreatingVote || participantOptions.length === 0}
        placeholder="비워두면 모든 사용자 참여 가능"
      />

      <Button
        onClick={() => {
          const d = new Date();
          d.setDate(d.getDate() + 3);
          onCreateVote({
            title: form.title.trim(),
            end_date: d.toISOString(),
            is_anonymous: false,
            allow_add_option: false,
            allow_multiple_choice: false,
            category: null,
            participant_ids: form.participants,
          });
        }}
        disabled={isCreatingVote || !form.title.trim()}
        className="w-full bg-brand-green hover:bg-brand-green/90 text-white"
      >
        {isCreatingVote ? "투표 생성 중..." : "투표 만들기"}
      </Button>
    </div>
  );
}

function FlatSuccess({ vote, cafe, onReset }) {
  return (
    <div className="space-y-4">
      <h3 className="text-sm font-extrabold text-gray-800 mb-3 flex items-center gap-2">
        <span className="w-1.5 h-1.5 rounded-full bg-brand-green block"></span>
        투표 생성 완료!
      </h3>
      <div className="text-sm text-gray-600 bg-green-50 border border-green-200 p-4 rounded-md flex flex-col gap-3">
        <div className="flex items-center gap-2 text-green-700 font-semibold">
          <CheckCircle2 className="w-5 h-5" />
          성공적으로 투표가 만들어졌습니다.
        </div>
        <p>
          <strong className="text-gray-800">{cafe?.name}</strong> 메뉴 {vote.options?.length || 0}개로 투표가 시작되었습니다.
        </p>
      </div>
      <div className="flex flex-col sm:flex-row gap-2 pt-2">
        <Button
          type="button"
          variant="outline"
          onClick={onReset}
          className="flex-1 border-gray-200 text-gray-600 hover:bg-gray-50"
        >
          새로 만들기
        </Button>
        <Button asChild className="flex-1 bg-brand-green hover:bg-brand-green/90 text-white">
          <Link href="/board" className="flex items-center justify-center gap-1.5">
            투표 보러가기 <ArrowRight className="w-4 h-4" />
          </Link>
        </Button>
      </div>
    </div>
  );
}

export const cafeVoteEmbedConfig = {
  greeting:
    "카페 메뉴 투표를 자동으로 만들어 드릴게요. 매장 이름을 입력하면 메뉴를 자동으로 채우고 투표를 즉시 시작할 수 있습니다.",
  embed: true,
};
