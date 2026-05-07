"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Button, buttonVariants } from "@/components/ui/button";
import { LayoutGrid, LogIn, LogOut, Shield } from "lucide-react";
import { useUser } from "@/context/UserContext";
import { cn } from "@/lib/utils";

export function Header({ initialIsAuthenticated = false, initialUserRole = null }) {
    const ctx = useUser();
    // SSR/첫 클라이언트 렌더에서는 layout 이 쿠키로부터 추론한 초기값을 사용해
    // 헤더 우측 액션(Admin/로그아웃 vs 로그인) 을 그려둔다. 마운트가 끝나면
    // UserContext 의 라이브 상태로 자동 전환되어 로그인/로그아웃이 즉시 반영된다.
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    const isAuthenticated = mounted ? ctx.isAuthenticated : initialIsAuthenticated;
    const userRole = mounted ? ctx.userRole : initialUserRole;
    const logout = ctx.logout;

    return (
        <header
            suppressHydrationWarning
            className="w-full h-12 flex items-center justify-between px-4 sm:px-6 bg-white/80 backdrop-blur-md border-b border-gray-100 shadow-sm fixed top-0 z-50"
        >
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

                {isAuthenticated && (userRole === "ADMIN" || userRole === "CULTURE_MANAGER" || userRole === "CHANGE_MANAGER") && (
                    <Link
                        href="/admin"
                        className={cn(
                            buttonVariants({ variant: "ghost", size: "sm" }),
                            "text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50 rounded-xl"
                        )}
                    >
                        <Shield className="w-4 h-4 mr-1.5" />
                        <span className="hidden sm:inline">Admin</span>
                    </Link>
                )}

                <div className="w-[1px] h-4 bg-gray-200 mx-1" />

                {isAuthenticated ? (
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
