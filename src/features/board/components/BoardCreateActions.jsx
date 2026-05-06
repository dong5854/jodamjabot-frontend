"use client";

import Link from "next/link";
import { Coffee } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { useUser } from "@/context/UserContext";
import { cn } from "@/lib/utils";

const ALLOWED_ROLES = ["CULTURE_MANAGER", "ADMIN"];

/**
 * 게시판 상단 좌측에 노출되는 "새로 만들기" 액션 그룹.
 * CULTURE_MANAGER 또는 ADMIN 권한 사용자만 노출됩니다.
 *
 * 향후 공지 자동 생성 등 자동생성 도구가 늘면 이 컴포넌트 안에서
 * 드롭다운(Menu)로 확장하면 됩니다. 현재는 단일 액션만 있어 버튼 그룹으로 둡니다.
 */
export function BoardCreateActions() {
  const { userRole, isLoading } = useUser();

  if (isLoading || !ALLOWED_ROLES.includes(userRole)) return null;

  return (
    <div className="flex items-center gap-2">
      <Link
        href="/board/cafe/generate"
        className={cn(
          buttonVariants({ variant: "outline", size: "sm" }),
          "border-brand-green/30 text-brand-green hover:bg-brand-green/5 hover:text-brand-green hover:border-brand-green/60 rounded-md"
        )}
      >
        <Coffee className="w-4 h-4 mr-1.5" />
        <span className="hidden sm:inline">카페 메뉴 투표 만들기</span>
        <span className="sm:hidden">카페 투표</span>
      </Link>
    </div>
  );
}
