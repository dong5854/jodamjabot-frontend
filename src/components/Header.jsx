"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Button, buttonVariants } from "@/components/ui/button";
import { LayoutGrid, LogIn, LogOut, Shield } from "lucide-react";
import { useUser } from "@/context/UserContext";
import { cn } from "@/lib/utils";

export function Header() {
    const { isAuthenticated, userRole, isAdminMode, toggleAdminMode, logout } = useUser();
    // 서버/클라 첫 렌더는 아무것도 그리지 않는다.
    // - 브라우저 확장(비밀번호 매니저, 번역기 등)이 hydration 전에 <header> 내부에
    //   <div> 를 주입해 "Did not expect server HTML to contain a <div> in <div>" 경고를
    //   유발하는 경로를 원천 차단한다 (서버 HTML 에 <header> 자체가 없으면 주입 대상이 없다).
    // - mounted 단일 게이트로 판단해 context 상태 변화 타이밍에 의한 hydration mismatch 도 피한다.
    // 상단 공간은 layout.jsx 의 `pt-12` 로 예약되어 있어 layout shift 가 발생하지 않는다.
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    if (!mounted) return null;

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
