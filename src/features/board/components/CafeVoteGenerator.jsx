"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Coffee,
  Plus,
  RefreshCw,
  Sparkles,
  Trash2,
  Users,
  Vote,
  X,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  FormInput,
  FormMultiSelect,
  FormRadioGroup,
  FormSelect,
} from "@/components/common/FormControls";
import { useGenerateCafeVote } from "@/features/board/hooks/useGenerateCafeVote";
import { cn } from "@/lib/utils";

const ALL_CATEGORY = "__all__";
const CATEGORY_LABEL = {
  coffee: "커피",
  "non-coffee": "논커피",
  food: "푸드",
};

const BOOLEAN_OPTIONS = [
  { value: "false", label: "아니오" },
  { value: "true", label: "예" },
];

/**
 * 카페 메뉴 자동 생성 → 투표 자동 생성 통합 위젯.
 * @param {{ className?: string }} props
 */
export function CafeVoteGenerator({ className }) {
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

  return (
    <div className={cn("w-full max-w-5xl mx-auto space-y-6", className)}>
      <Hero step={step} />

      {error && (
        <div
          role="alert"
          className="px-4 py-3 rounded-md border border-red-200 bg-red-50 text-sm text-red-600"
        >
          {error}
        </div>
      )}

      {step === "input" && (
        <CafeInputCard
          isLoading={isGeneratingCafe}
          onSubmit={generateCafe}
        />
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

export function Hero({ step }) {
  const subtitle = useMemo(() => {
    if (step === "input") return "매장 이름만 입력하면 메뉴를 자동으로 채워 투표 후보로 만들어 드립니다.";
    if (step === "preview") return "생성된 메뉴를 확인하고 투표 옵션을 설정하세요.";
    return "투표가 성공적으로 만들어졌습니다.";
  }, [step]);

  return (
    <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-6 md:p-7">
      <div className="flex items-start gap-3">
        <div className="shrink-0 w-10 h-10 rounded-md bg-gradient-to-br from-brand-green via-[#10B981] to-brand-yellow flex items-center justify-center text-white">
          <Coffee className="w-5 h-5" />
        </div>
        <div className="flex-1">
          <h2 className="text-xl md:text-2xl font-bold text-gray-800">카페 메뉴 투표 자동 생성</h2>
          <p className="text-sm text-gray-500 mt-1 leading-relaxed">{subtitle}</p>
        </div>
        <Stepper step={step} />
      </div>
    </div>
  );
}

export function Stepper({ step }) {
  const steps = [
    { id: "input", label: "1. 매장 입력" },
    { id: "preview", label: "2. 메뉴/투표" },
    { id: "done", label: "3. 완료" },
  ];
  const activeIndex = steps.findIndex((s) => s.id === step);

  return (
    <ol className="hidden md:flex items-center gap-1 text-xs">
      {steps.map((s, idx) => {
        const isActive = idx === activeIndex;
        const isPast = idx < activeIndex;
        return (
          <li
            key={s.id}
            className={cn(
              "px-2.5 py-1 rounded-md font-medium",
              isActive && "bg-brand-green/10 text-brand-green",
              isPast && "text-gray-400",
              !isActive && !isPast && "text-gray-300"
            )}
          >
            {s.label}
          </li>
        );
      })}
    </ol>
  );
}

export function CafeInputCard({ isLoading, onSubmit }) {
  const [name, setName] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isLoading) return;
    onSubmit(name);
  };

  return (
    <Card className="border border-gray-100 border-0 ring-0 shadow-none bg-transparent rounded-none overflow-hidden">
      <CardHeader className="pb-3 border-b border-gray-100">
        <CardTitle className="text-base text-gray-800 flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-brand-green" />
          매장 이름으로 메뉴 자동 채우기
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-5">
        <form onSubmit={handleSubmit} className="space-y-4">
          <FormInput
            label="매장 이름"
            name="cafe-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="예: 메가커피 강남점, 스타벅스 판교점"
            disabled={isLoading}
          />
          <Button
            type="submit"
            disabled={isLoading || !name.trim()}
            className="w-full sm:w-auto bg-brand-green hover:bg-brand-green/90 text-white disabled:bg-gray-300 disabled:text-gray-500"
          >
            {isLoading ? (
              <span className="flex items-center gap-2">
                <RefreshCw className="w-4 h-4 animate-spin" />
                메뉴 생성 중…
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <Sparkles className="w-4 h-4" />
                메뉴 자동 생성
              </span>
            )}
          </Button>
        </form>

        {isLoading && (
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="border border-gray-100 rounded-md p-3 bg-gray-50/50">
                <Skeleton className="h-4 w-1/2 mb-2" />
                <Skeleton className="h-3 w-3/4" />
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export function PreviewSection({ cafe, eligibleUsers, isCreatingVote, onCreateVote, onAddMenuItem, onDeleteMenuItem, onReset }) {
  const categoryOptions = useMemo(() => {
    const set = new Set(
      cafe.menu_items.map((m) => m.category).filter((c) => !!c)
    );
    return [
      { value: ALL_CATEGORY, label: "전체 메뉴" },
      ...[...set].map((c) => ({ value: c, label: CATEGORY_LABEL[c] || c })),
    ];
  }, [cafe.menu_items]);

  const defaultEndDate = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + 3);
    d.setMinutes(0, 0, 0);
    return toLocalInputValue(d);
  }, []);

  const [form, setForm] = useState({
    title: `${cafe.name} 메뉴 투표`,
    end_date: defaultEndDate,
    is_anonymous: "false",
    allow_add_option: "false",
    allow_multiple_choice: "false",
    category: ALL_CATEGORY,
    participants: [], // 빈 배열 = 모든 사용자 참여 가능
  });

  const participantOptions = useMemo(
    () =>
      (eligibleUsers || []).map((u) => ({
        // 식별자는 username 으로 통일: 백엔드 user 응답이 numeric id를 항상 내려주지 않으므로
        // username 기반 화이트리스트가 BoardView 의 인라인 투표 검증과도 키가 일치합니다.
        value: u.username,
        label: u.group ? `${u.name || u.username} (${u.group})` : (u.name || u.username),
      })),
    [eligibleUsers]
  );

  // 그룹별 일괄 추가/해제용 매핑: { 'GS': ['sjng','mskang'], ... }
  const groupMap = useMemo(() => {
    const map = new Map();
    (eligibleUsers || []).forEach((u) => {
      if (!u.group) return;
      const list = map.get(u.group) || [];
      list.push(u.username);
      map.set(u.group, list);
    });
    return [...map.entries()].map(([group, ids]) => ({ group, ids }));
  }, [eligibleUsers]);

  const handleToggleGroup = (groupIds) => {
    setForm((prev) => {
      const allSelected = groupIds.every((id) => prev.participants.includes(id));
      const next = allSelected
        ? prev.participants.filter((id) => !groupIds.includes(id))
        : Array.from(new Set([...prev.participants, ...groupIds]));
      return { ...prev, participants: next };
    });
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const filteredMenus = useMemo(() => {
    if (form.category === ALL_CATEGORY) return cafe.menu_items;
    return cafe.menu_items.filter((m) => m.category === form.category);
  }, [cafe.menu_items, form.category]);

  const isFormValid = form.title.trim().length > 0 && filteredMenus.length > 0;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!isFormValid || isCreatingVote) return;
    onCreateVote({
      title: form.title.trim(),
      end_date: form.end_date,
      is_anonymous: form.is_anonymous === "true",
      allow_add_option: form.allow_add_option === "true",
      allow_multiple_choice: form.allow_multiple_choice === "true",
      category: form.category === ALL_CATEGORY ? null : form.category,
      // username 문자열 배열 — VoteDetail / submitVote 양쪽이 username 으로 검증합니다.
      participant_ids: form.participants.filter((v) => typeof v === "string" && v.length > 0),
    });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
      {/* 왼쪽: 메뉴 미리보기 */}
      <Card className="border border-gray-100 lg:col-span-3 border-0 ring-0 shadow-none bg-transparent rounded-none overflow-hidden">
        <CardHeader className="pb-3 border-b border-gray-100">
          <div className="flex items-center justify-between gap-2">
            <CardTitle className="text-base text-gray-800 flex items-center gap-2">
              <Coffee className="w-4 h-4 text-brand-green" />
              {cafe.name}
              <span className="ml-1 text-xs font-medium text-gray-400">메뉴 {cafe.menu_items.length}개</span>
            </CardTitle>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={onReset}
              className="h-7 text-xs text-gray-500 hover:text-gray-700"
            >
              <RefreshCw className="w-3.5 h-3.5 mr-1" />
              다시 검색
            </Button>
          </div>
        </CardHeader>
        <CardContent className="pt-4">
          {filteredMenus.length === 0 ? (
            <EmptyMenu />
          ) : (
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {filteredMenus.map((menu) => (
                <li
                  key={menu.id}
                  className="group relative border border-gray-100 rounded-md p-3 bg-gray-50/40 hover:bg-white hover:border-brand-green/40 transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => onDeleteMenuItem(menu.id)}
                    aria-label={`${menu.name} 삭제`}
                    className="absolute top-2 right-2 w-7 h-7 inline-flex items-center justify-center rounded-md text-gray-400 hover:text-red-500 hover:bg-red-50 opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                  <div className="flex items-baseline justify-between gap-2 pr-7">
                    <p className="text-sm font-semibold text-gray-800 truncate">{menu.name}</p>
                    {typeof menu.price === "number" && (
                      <span className="text-xs font-semibold text-gray-600 shrink-0">
                        {menu.price.toLocaleString()}원
                      </span>
                    )}
                  </div>
                  {menu.description && (
                    <p className="text-xs text-gray-500 mt-1 leading-relaxed line-clamp-2">{menu.description}</p>
                  )}
                  {menu.category && (
                    <span className="inline-flex mt-2 text-[11px] font-medium px-2 py-0.5 rounded-md bg-brand-green/10 text-brand-green">
                      {CATEGORY_LABEL[menu.category] || menu.category}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          )}

          <AddMenuRow onAdd={onAddMenuItem} />
        </CardContent>
      </Card>

      {/* 오른쪽: 투표 설정 */}
      <Card className="border border-gray-100 lg:col-span-2 border-0 ring-0 shadow-none bg-transparent rounded-none overflow-hidden">
        <CardHeader className="pb-3 border-b border-gray-100">
          <CardTitle className="text-base text-gray-800 flex items-center gap-2">
            <Vote className="w-4 h-4 text-brand-green" />
            투표 설정
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-5">
          <form onSubmit={handleSubmit} className="space-y-4">
            <FormInput
              label="투표 제목"
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="예: 이번 주 회식 카페 메뉴 투표"
              disabled={isCreatingVote}
            />

            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1.5 ml-1">
                투표 종료일시
              </label>
              <input
                type="datetime-local"
                name="end_date"
                value={form.end_date}
                onChange={handleChange}
                disabled={isCreatingVote}
                className={cn(
                  "w-full px-4 py-3 h-auto text-sm border border-gray-200 rounded-md bg-gray-50/50",
                  "focus:outline-none focus:border-brand-green focus:ring-0 focus:bg-white",
                  "disabled:opacity-50 disabled:cursor-not-allowed"
                )}
              />
            </div>

            <FormSelect
              label="메뉴 카테고리"
              name="category"
              value={form.category}
              onChange={handleChange}
              options={categoryOptions}
              disabled={isCreatingVote}
              placeholder="카테고리 선택"
            />

            <div>
              <FormMultiSelect
                label="참여 가능한 사용자"
                name="participants"
                value={form.participants}
                onChange={handleChange}
                options={participantOptions}
                disabled={isCreatingVote || participantOptions.length === 0}
                placeholder={
                  participantOptions.length === 0
                    ? "사용자 목록을 불러오는 중…"
                    : "비워두면 모든 사용자 참여 가능"
                }
              />
              {groupMap.length > 0 && (
                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-gray-400 mr-0.5">
                    <Users className="w-3 h-3" />
                    그룹 일괄 추가
                  </span>
                  {groupMap.map(({ group, ids }) => {
                    const allSelected = ids.every((id) => form.participants.includes(id));
                    return (
                      <button
                        key={group}
                        type="button"
                        disabled={isCreatingVote}
                        onClick={() => handleToggleGroup(ids)}
                        className={cn(
                          "inline-flex items-center gap-1 px-2.5 py-1 rounded-full border text-[11px] font-medium transition-colors",
                          allSelected
                            ? "border-brand-green bg-brand-green/10 text-brand-green"
                            : "border-gray-200 bg-white text-gray-600 hover:border-brand-green/40 hover:text-brand-green",
                          isCreatingVote && "opacity-50 cursor-not-allowed"
                        )}
                      >
                        <span>{group}</span>
                        <span className="text-gray-400">({ids.length})</span>
                        {allSelected && <CheckCircle2 className="w-3 h-3" />}
                      </button>
                    );
                  })}
                </div>
              )}
              <p className="mt-2 ml-1 text-[11px] text-gray-400 leading-relaxed">
                선택한 사용자만 투표에 참여할 수 있습니다. 비워두면 모두 참여 가능합니다.
                그룹 칩을 누르면 해당 그룹의 모든 멤버가 한 번에 추가/해제됩니다.
              </p>
            </div>

            <FormRadioGroup
              label="익명 투표"
              name="is_anonymous"
              value={form.is_anonymous}
              onChange={handleChange}
              options={BOOLEAN_OPTIONS}
              disabled={isCreatingVote}
            />

            <FormRadioGroup
              label="복수 선택 허용"
              name="allow_multiple_choice"
              value={form.allow_multiple_choice}
              onChange={handleChange}
              options={BOOLEAN_OPTIONS}
              disabled={isCreatingVote}
            />

            <FormRadioGroup
              label="참여자 항목 추가 허용"
              name="allow_add_option"
              value={form.allow_add_option}
              onChange={handleChange}
              options={BOOLEAN_OPTIONS}
              disabled={isCreatingVote}
            />

            <Button
              type="submit"
              disabled={!isFormValid || isCreatingVote}
              className="w-full bg-brand-green hover:bg-brand-green/90 text-white disabled:bg-gray-300 disabled:text-gray-500"
            >
              {isCreatingVote ? (
                <span className="flex items-center gap-2">
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  투표 생성 중…
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <Vote className="w-4 h-4" />
                  투표 만들기
                </span>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

const CATEGORY_OPTIONS_FOR_ADD = [
  { value: "coffee", label: "커피" },
  { value: "non-coffee", label: "논커피" },
  { value: "food", label: "푸드" },
];

function AddMenuRow({ onAdd }) {
  const [open, setOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ name: "", price: "", category: "coffee", description: "" });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const reset = () => {
    setForm({ name: "", price: "", category: "coffee", description: "" });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || submitting) return;
    setSubmitting(true);
    try {
      const priceNumber = form.price.trim() === "" ? null : Number(form.price);
      await onAdd({
        name: form.name,
        price: Number.isFinite(priceNumber) ? priceNumber : null,
        category: form.category,
        description: form.description,
      });
      reset();
      setOpen(false);
    } finally {
      setSubmitting(false);
    }
  };

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={cn(
          "mt-3 w-full inline-flex items-center justify-center gap-1.5 py-3 rounded-md",
          "border border-dashed border-gray-200 text-sm text-gray-500",
          "hover:border-brand-green/60 hover:text-brand-green hover:bg-brand-green/5 transition-colors"
        )}
      >
        <Plus className="w-4 h-4" />
        메뉴 추가
      </button>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-3 border border-brand-green/30 rounded-md p-4 bg-white space-y-3"
    >
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold text-gray-800">새 메뉴 추가</p>
        <button
          type="button"
          onClick={() => {
            reset();
            setOpen(false);
          }}
          aria-label="추가 취소"
          className="w-7 h-7 inline-flex items-center justify-center rounded-md text-gray-400 hover:text-gray-700 hover:bg-gray-50"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <FormInput
          label="메뉴 이름"
          name="name"
          value={form.name}
          onChange={handleChange}
          placeholder="예: 콜드브루"
          disabled={submitting}
        />
        <FormInput
          label="가격(원)"
          name="price"
          value={form.price}
          onChange={handleChange}
          placeholder="예: 4500"
          disabled={submitting}
        />
        <FormSelect
          label="카테고리"
          name="category"
          value={form.category}
          onChange={handleChange}
          options={CATEGORY_OPTIONS_FOR_ADD}
          disabled={submitting}
        />
        <FormInput
          label="설명 (선택)"
          name="description"
          value={form.description}
          onChange={handleChange}
          placeholder="간단한 설명"
          disabled={submitting}
        />
      </div>
      <div className="flex justify-end">
        <Button
          type="submit"
          disabled={!form.name.trim() || submitting}
          className="bg-brand-green hover:bg-brand-green/90 text-white disabled:bg-gray-300 disabled:text-gray-500"
        >
          {submitting ? (
            <span className="flex items-center gap-2">
              <RefreshCw className="w-4 h-4 animate-spin" />
              추가 중…
            </span>
          ) : (
            <span className="flex items-center gap-2">
              <Plus className="w-4 h-4" />
              추가
            </span>
          )}
        </Button>
      </div>
    </form>
  );
}

function EmptyMenu() {
  return (
    <div className="py-10 text-center text-sm text-gray-400">
      선택한 카테고리에 해당하는 메뉴가 없어요.
    </div>
  );
}

export function SuccessCard({ vote, cafe, onReset }) {
  return (
    <Card className="border border-brand-green/30 bg-gradient-to-br from-white to-green-50/40 border-0 ring-0 shadow-none bg-transparent rounded-none overflow-hidden">
      <CardContent className="pt-6 pb-6">
        <div className="flex flex-col md:flex-row md:items-center gap-4">
          <div className="shrink-0 w-12 h-12 rounded-full bg-brand-green/15 flex items-center justify-center text-brand-green">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div className="flex-1">
            <h3 className="text-base font-semibold text-gray-800">투표가 성공적으로 만들어졌습니다.</h3>
            <p className="text-sm text-gray-500 mt-1">
              <span className="font-medium text-gray-700">{cafe?.name}</span>의 메뉴 {vote.options.length}개로 투표가 시작되었습니다.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={onReset}
              className="border-gray-200 text-gray-600 hover:bg-gray-50"
            >
              <RefreshCw className="w-4 h-4 mr-1.5" />
              새로 만들기
            </Button>
            <Button
              asChild
              className="bg-brand-green hover:bg-brand-green/90 text-white"
            >
              <Link href="/board" className="inline-flex items-center gap-1.5">
                투표 보러가기
                <ArrowRight className="w-4 h-4" />
              </Link>
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

/**
 * Date 객체를 <input type="datetime-local">에서 사용 가능한 로컬 시간 문자열로 변환합니다.
 * @param {Date} date
 */
function toLocalInputValue(date) {
  const pad = (n) => String(n).padStart(2, "0");
  const yyyy = date.getFullYear();
  const mm = pad(date.getMonth() + 1);
  const dd = pad(date.getDate());
  const hh = pad(date.getHours());
  const mi = pad(date.getMinutes());
  return `${yyyy}-${mm}-${dd}T${hh}:${mi}`;
}
