"use client";

import Link from "next/link";
import { Eye, EyeOff, UserPlus, Loader2, CheckCircle2, ChevronDown } from "lucide-react";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { useSignup } from "@/features/auth/hooks/useAuth";

/** 공통 인풋 클래스 (FormControls.jsx의 COMMON_CLASSES.input과 동일 톤) */
const INPUT_CLS = cn(
  "w-full px-4 !h-[46px] border border-gray-200 rounded-md bg-gray-50/50",
  "text-sm transition-colors outline-none",
  "focus:outline-none focus:border-brand-green focus:ring-0",
  "focus-visible:ring-0 focus-visible:outline-none focus:bg-white",
  "disabled:opacity-50 disabled:cursor-not-allowed"
);

/**
 * 회원가입 폼 컴포넌트.
 * useSignup 훅에서 상태와 로직을 주입받아 렌더링만 담당합니다.
 * @returns {JSX.Element}
 */
export function SignupForm() {
  const {
    form,
    groups,
    isLoading,
    isGroupLoading,
    error,
    success,
    handleChange,
    handleSubmit,
    loadGroups,
  } = useSignup();

  const [showPassword, setShowPassword] = useState(false);
  const [showPasswordConfirm, setShowPasswordConfirm] = useState(false);

  // 마운트 시 그룹 목록 로드
  useEffect(() => {
    loadGroups();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // 성공 화면
  if (success) {
    return (
      <div className="w-full max-w-md mx-auto">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 text-center">
          <div className="flex justify-center mb-4">
            <CheckCircle2 className="w-14 h-14 text-brand-green" />
          </div>
          <h2 className="text-xl font-bold text-gray-800 mb-2">
            회원가입 완료!
          </h2>
          <p className="text-sm text-gray-500">
            잠시 후 로그인 페이지로 이동합니다...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-md mx-auto">
      {/* 카드 */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
        {/* 헤더 */}
        <div className="mb-8 text-center">
          <Link
            href="/"
            className="inline-block font-extrabold text-2xl tracking-tight bg-gradient-to-r from-brand-green to-brand-yellow bg-clip-text text-transparent mb-4"
          >
            JODAMI
          </Link>
          <h1 className="text-xl font-bold text-gray-800">회원가입</h1>
          <p className="text-sm text-gray-500 mt-1">
            새 계정을 만들어 시작해보세요
          </p>
        </div>

        {/* 에러 메시지 */}
        {error && (
          <div className="mb-5 px-4 py-3 rounded-xl bg-red-50 border border-red-100 text-sm text-red-600 flex items-start gap-2">
            <span className="mt-0.5 shrink-0">⚠️</span>
            <span>{error}</span>
          </div>
        )}

        {/* 폼 */}
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {/* 아이디 */}
          <div>
            <label
              htmlFor="signup-username"
              className="block text-xs font-semibold text-gray-500 mb-1.5 ml-1"
            >
              아이디
            </label>
            <Input
              id="signup-username"
              type="text"
              name="username"
              value={form.username}
              onChange={handleChange}
              placeholder="3~50자, 영문·숫자·_·- 만 허용"
              autoComplete="username"
              disabled={isLoading}
              // 비밀번호 매니저/자동완성 확장이 hydration 전에 속성을 주입하면서
              // 발생하는 "Extra attributes from the server" 경고를 무시한다.
              suppressHydrationWarning
              className={INPUT_CLS}
            />
          </div>

          {/* 비밀번호 */}
          <div>
            <label
              htmlFor="signup-password"
              className="block text-xs font-semibold text-gray-500 mb-1.5 ml-1"
            >
              비밀번호
            </label>
            <div className="relative">
              <Input
                id="signup-password"
                type={showPassword ? "text" : "password"}
                name="password"
                value={form.password}
                onChange={handleChange}
                placeholder="8자 이상 입력하세요"
                autoComplete="new-password"
                disabled={isLoading}
                suppressHydrationWarning
                className={cn(INPUT_CLS, "pr-11")}
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                tabIndex={-1}
                aria-label={showPassword ? "비밀번호 숨기기" : "비밀번호 보기"}
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          {/* 비밀번호 확인 */}
          <div>
            <label
              htmlFor="signup-password-confirm"
              className="block text-xs font-semibold text-gray-500 mb-1.5 ml-1"
            >
              비밀번호 확인
            </label>
            <div className="relative">
              <Input
                id="signup-password-confirm"
                type={showPasswordConfirm ? "text" : "password"}
                name="passwordConfirm"
                value={form.passwordConfirm}
                onChange={handleChange}
                placeholder="비밀번호를 다시 입력하세요"
                autoComplete="new-password"
                disabled={isLoading}
                suppressHydrationWarning
                className={cn(INPUT_CLS, "pr-11", {
                  "border-brand-green bg-white":
                    form.password &&
                    form.passwordConfirm &&
                    form.password === form.passwordConfirm,
                  "border-red-300":
                    form.passwordConfirm &&
                    form.password !== form.passwordConfirm,
                })}
              />
              <button
                type="button"
                onClick={() => setShowPasswordConfirm((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                tabIndex={-1}
                aria-label={showPasswordConfirm ? "비밀번호 숨기기" : "비밀번호 보기"}
              >
                {showPasswordConfirm ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
            {/* 비밀번호 일치 여부 인라인 피드백 */}
            {form.passwordConfirm && (
              <p
                className={cn(
                  "text-xs mt-1 ml-1",
                  form.password === form.passwordConfirm
                    ? "text-brand-green"
                    : "text-red-500"
                )}
              >
                {form.password === form.passwordConfirm
                  ? "✓ 비밀번호가 일치합니다"
                  : "비밀번호가 일치하지 않습니다"}
              </p>
            )}
          </div>

          {/* 소속 그룹 */}
          <div>
            <label
              htmlFor="signup-group"
              className="block text-xs font-semibold text-gray-500 mb-1.5 ml-1"
            >
              소속 그룹
            </label>
            <div className="relative">
              <select
                id="signup-group"
                name="group_id"
                value={form.group_id}
                onChange={handleChange}
                disabled={isLoading || isGroupLoading}
                className={cn(
                  INPUT_CLS,
                  "appearance-none pr-10",
                  !form.group_id && "text-gray-400"
                )}
              >
                <option value="" disabled>
                  {isGroupLoading ? "그룹 불러오는 중..." : "소속 그룹을 선택하세요"}
                </option>
                {groups.map((group) => (
                  <option key={group.id} value={String(group.id)} className="text-gray-700">
                    {group.name}
                  </option>
                ))}
              </select>
              <ChevronDown
                aria-hidden="true"
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"
              />
            </div>
          </div>

          {/* 회원가입 버튼 */}
          <Button
            id="signup-submit-btn"
            type="submit"
            disabled={isLoading}
            className={cn(
              "w-full !h-[46px] mt-2 rounded-xl font-semibold text-sm text-white",
              "bg-gradient-to-r from-brand-green to-emerald-500",
              "hover:from-brand-green/90 hover:to-emerald-500/90",
              "transition-all duration-200 shadow-sm",
              "disabled:opacity-60 disabled:cursor-not-allowed"
            )}
          >
            {isLoading ? (
              <span className="flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin" />
                가입 중...
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <UserPlus className="w-4 h-4" />
                회원가입
              </span>
            )}
          </Button>
        </form>

        {/* 로그인 링크 */}
        <p className="mt-6 text-center text-sm text-gray-500">
          이미 계정이 있으신가요?{" "}
          <Link
            href="/login"
            className="font-semibold text-brand-green hover:text-brand-green/80 transition-colors"
          >
            로그인
          </Link>
        </p>
      </div>
    </div>
  );
}
