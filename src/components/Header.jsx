"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Button, buttonVariants } from "@/components/ui/button";
import { LayoutGrid, LogIn, LogOut } from "lucide-react";
import { useUser } from "@/context/UserContext";
import { cn } from "@/lib/utils";

/**
 * 로그인/로그아웃 버튼 스켈레톤.
 * 실제 버튼(h-9, rounded-xl, outline)의 실루엣과 내부 구조(아이콘+텍스트 자리)를 그대로 암시하여
 * 상태 결정 전후 layout shift 없이 부드럽게 전환되도록 한다.
 */
function AuthButtonSkeleton() {
    return (
        <div
            aria-hidden="true"
            className="relative h-9 w-[52px] sm:w-[92px] rounded-xl border border-gray-200 bg-white overflow-hidden flex items-center px-3"
        >
            <div className="h-3.5 w-3.5 rounded-full bg-gray-200/80" />
            <div className="ml-1.5 h-2 w-10 rounded-full bg-gray-200/80 hidden sm:block" />
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/80 to-transparent animate-shimmer-sweep" />
        </div>
    );
}

export function Header() {
    const { isAuthenticated, logout } = useUser();
    // 서버/클라 첫 렌더는 항상 스켈레톤만 출력. useEffect 이후 비로소 실제 상태에 따른 버튼으로 교체.
    // isLoading 에 의존하던 기존 게이트는 context 상태 변화 타이밍에 따라 서버/클라 VDOM 이
    // 엇갈리는 hydration mismatch 를 유발했으므로, mounted 단일 게이트로만 판단.
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    return (
        <header className="w-full h-12 flex items-center justify-between px-4 sm:px-6 bg-white/80 backdrop-blur-md border-b border-gray-100 shadow-sm fixed top-0 z-50">
            {/* 좌측 로고 */}
            <div className="flex items-center">
                <Link
                    href="/"
                    className="font-extrabold text-xl tracking-tight bg-gradient-to-r from-brand-green to-brand-yellow bg-clip-text text-transparent hover:opacity-80 transition-opacity"
                >
                    JODAMI
                </Link>
            </div>

            {/* 우측 네비게이션 및 액션 */}
            <div className="flex items-center gap-2">
                {/* Board 네비게이션: Link 에 buttonVariants 직접 적용 (Slot/asChild 경로 우회) */}
                <Link
                    href="/board"
                    className={cn(
                        buttonVariants({ variant: "ghost", size: "sm" }),
                        "text-gray-600 hover:text-brand-green hover:bg-green-50 rounded-xl"
                    )}
                >
                    <LayoutGrid className="w-4 h-4 mr-1.5" />
                    <span className="hidden sm:inline">Board</span>
                </Link>

                <div className="w-[1px] h-4 bg-gray-200 mx-1" />

                {!mounted ? (
                    <AuthButtonSkeleton />
                ) : isAuthenticated ? (
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={logout}
                        className="text-gray-600 border-gray-200 hover:bg-red-50 hover:text-red-500 rounded-xl transition-colors"
                    >
                        <LogOut className="w-4 h-4 mr-1.5" />
                        <span className="hidden sm:inline">로그아웃</span>
                    </Button>
                ) : (
                    <Link
                        href="/login"
                        className={cn(
                            buttonVariants({ variant: "outline", size: "sm" }),
                            "text-gray-600 border-gray-200 hover:bg-gray-50 rounded-xl"
                        )}
                    >
                        <LogIn className="w-4 h-4 mr-1.5" />
                        <span className="hidden sm:inline">로그인</span>
                    </Link>
                )}
            </div>
        </header>
    );
}
