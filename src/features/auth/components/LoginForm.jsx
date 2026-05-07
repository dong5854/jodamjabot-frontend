"use client";

import Link from "next/link";
import { Eye, EyeOff, LogIn, Loader2 } from "lucide-react";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { useLogin } from "@/features/auth/hooks/useAuth";

/**
 * 로그인 폼 컴포넌트.
 * useLogin 훅에서 상태와 로직을 주입받아 순수하게 렌더링만 담당합니다.
 * @returns {JSX.Element}
 */
export function LoginForm() {
  const { form, isLoading, error, handleChange, handleSubmit } = useLogin();
  const [showPassword, setShowPassword] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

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
          <h1 className="text-xl font-bold text-gray-800">로그인</h1>
          <p className="text-sm text-gray-500 mt-1">
            조직문화 어시스턴트에 오신 것을 환영합니다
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
        <form onSubmit={handleSubmit} method="POST" className="space-y-4" noValidate>
          {/* 아이디 */}
          <div>
            <label
              htmlFor="login-username"
              className="block text-xs font-semibold text-gray-500 mb-1.5 ml-1"
            >
              아이디
            </label>
            <Input
              id="login-username"
              type="text"
              name="username"
              value={form.username}
              onChange={handleChange}
              placeholder="아이디를 입력하세요"
              autoComplete="username"
              disabled={isLoading}
              suppressHydrationWarning
              className={cn(
                "w-full px-4 !h-[46px] border border-gray-200 rounded-md bg-gray-50/50",
                "text-sm transition-colors outline-none",
                "focus:outline-none focus:border-brand-green focus:ring-0",
                "focus-visible:ring-0 focus-visible:outline-none focus:bg-white",
                "disabled:opacity-50 disabled:cursor-not-allowed"
              )}
            />
          </div>

          {/* 비밀번호 */}
          <div>
            <label
              htmlFor="login-password"
              className="block text-xs font-semibold text-gray-500 mb-1.5 ml-1"
            >
              비밀번호
            </label>
            <div className="relative">
              <Input
                id="login-password"
                type={showPassword ? "text" : "password"}
                name="password"
                value={form.password}
                onChange={handleChange}
                placeholder="비밀번호를 입력하세요"
                autoComplete="current-password"
                disabled={isLoading}
                suppressHydrationWarning
                className={cn(
                  "w-full px-4 pr-11 !h-[46px] border border-gray-200 rounded-md bg-gray-50/50",
                  "text-sm transition-colors outline-none",
                  "focus:outline-none focus:border-brand-green focus:ring-0",
                  "focus-visible:ring-0 focus-visible:outline-none focus:bg-white",
                  "disabled:opacity-50 disabled:cursor-not-allowed"
                )}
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

          {/* 로그인 버튼 */}
          <Button
            id="login-submit-btn"
            type="submit"
            disabled={isLoading || !mounted}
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
                로그인 중...
              </span>
            ) : (
              <span className="flex items-center gap-2">
                {!mounted ? <Loader2 className="w-4 h-4 animate-spin" /> : <LogIn className="w-4 h-4" />}
                로그인
              </span>
            )}
          </Button>
        </form>

        {/* 회원가입 링크 */}
        <p className="mt-6 text-center text-sm text-gray-500">
          계정이 없으신가요?{" "}
          <Link
            href="/signup"
            className="font-semibold text-brand-green hover:text-brand-green/80 transition-colors"
          >
            회원가입
          </Link>
        </p>
      </div>
    </div>
  );
}
