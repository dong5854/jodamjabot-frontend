"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { LayoutGrid, LogIn, LogOut } from "lucide-react";
import { useUser } from "@/context/UserContext";

export function Header() {
    const { isAuthenticated, logout, isLoading } = useUser();
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    const isLoggedIn = isAuthenticated;
    const showLoading = !mounted || isLoading;

    return (
        <header className="w-full h-12 flex items-center justify-between px-4 sm:px-6 bg-white/80 backdrop-blur-md border-b border-gray-100 shadow-sm fixed top-0 z-50">
            {/* 좌측 로고 */}
            <div className="flex items-center">
                <Link href="/" className="font-extrabold text-xl tracking-tight bg-gradient-to-r from-brand-green to-brand-yellow bg-clip-text text-transparent hover:opacity-80 transition-opacity">
                    JODAMI
                </Link>
            </div>

            {/* 우측 네비게이션 및 액션 */}
            <div className="flex items-center gap-2">
                <Button asChild variant="ghost" size="sm" className="text-gray-600 hover:text-brand-green hover:bg-green-50 rounded-xl">
                    <Link href="/board">
                        <LayoutGrid className="w-4 h-4 mr-1.5" />
                        <span className="hidden sm:inline">Board</span>
                    </Link>
                </Button>

                <div className="w-[1px] h-4 bg-gray-200 mx-1"></div>

                {showLoading ? (
                    <div className="w-[72px] h-[32px] sm:w-[90px] animate-pulse bg-gray-100 rounded-xl"></div>
                ) : isLoggedIn ? (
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
                    <Button asChild variant="outline" size="sm" className="text-gray-600 border-gray-200 hover:bg-gray-50 rounded-xl">
                        <Link href="/login">
                            <LogIn className="w-4 h-4 mr-1.5" />
                            <span className="hidden sm:inline">로그인</span>
                        </Link>
                    </Button>
                )}
            </div>
        </header>
    );
}
