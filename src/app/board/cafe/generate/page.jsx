"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useUser } from "@/context/UserContext";
import { CafeVoteGenerator } from "@/features/board/components/CafeVoteGenerator";

const ALLOWED_ROLES = ["CULTURE_MANAGER", "ADMIN"];

/**
 * 카페 메뉴 자동 생성 → 투표 생성 페이지.
 * 권한: CULTURE_MANAGER 또는 ADMIN.
 */
export default function GenerateCafeVotePage() {
  const router = useRouter();
  const { userRole, isLoading } = useUser();

  useEffect(() => {
    if (isLoading) return;
    if (!ALLOWED_ROLES.includes(userRole)) {
      alert("조직문화 담당자 또는 관리자만 접근할 수 있습니다.");
      router.replace("/chat");
    }
  }, [userRole, isLoading, router]);

  if (isLoading || !ALLOWED_ROLES.includes(userRole)) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="text-gray-500 animate-pulse">권한을 확인하는 중입니다...</div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 p-6 md:p-10">
      <div className="max-w-5xl mx-auto mb-6">
        <button
          type="button"
          onClick={() => router.push("/board")}
          className="text-sm text-gray-500 hover:text-gray-900 flex items-center gap-1 transition-colors"
        >
          ← 게시판으로 돌아가기
        </button>
      </div>
      <CafeVoteGenerator />
    </main>
  );
}
