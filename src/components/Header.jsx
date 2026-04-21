import Link from "next/link";
import { Button } from "@/components/ui/button";
import { LayoutGrid, LogIn, User } from "lucide-react";

export function Header() {
    // TODO: 전역 상태(Store)나 인증 로직이 붙으면 실제 로그인 상태로 변경
    const isLoggedIn = false; 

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
                <Link href="/board">
                    <Button variant="ghost" size="sm" className="text-gray-600 hover:text-brand-green hover:bg-green-50 rounded-xl">
                        <LayoutGrid className="w-4 h-4 mr-1.5" />
                        <span className="hidden sm:inline">Board</span>
                    </Button>
                </Link>

                <div className="w-[1px] h-4 bg-gray-200 mx-1"></div>

                {isLoggedIn ? (
                    <Link href="/mypage">
                        <Button variant="ghost" size="sm" className="text-gray-600 hover:text-brand-yellow hover:bg-yellow-50 rounded-xl">
                            <User className="w-4 h-4 mr-1.5" />
                            <span className="hidden sm:inline">마이페이지</span>
                        </Button>
                    </Link>
                ) : (
                    <Link href="/login">
                        <Button variant="outline" size="sm" className="text-gray-600 border-gray-200 hover:bg-gray-50 rounded-xl">
                            <LogIn className="w-4 h-4 mr-1.5" />
                            <span className="hidden sm:inline">로그인</span>
                        </Button>
                    </Link>
                )}
            </div>
        </header>
    );
}
