"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useUser } from "@/context/UserContext";
import { NoticeGenerator } from "@/features/board/components/NoticeGenerator";

export default function GenerateNoticePage() {
  const router = useRouter();
  const { userRole, isLoading } = useUser();

  useEffect(() => {
    // 로딩이 끝난 후 권한 검사
    if (!isLoading) {
      if (userRole?.toLowerCase() !== "culture_manager") {
        alert("조직문화 담당자만 접근할 수 있습니다.");
        router.replace("/chat");
      }
    }
  }, [userRole, isLoading, router]);

  // 로딩 중이거나 권한이 없으면 빈 화면 (혹은 로딩 UI) 노출
  if (isLoading || userRole?.toLowerCase() !== "culture_manager") {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="text-gray-500 animate-pulse">권한을 확인하는 중입니다...</div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 p-6 md:p-12">
      <div className="max-w-6xl mx-auto mb-6 flex items-center">
        <button 
          onClick={() => router.push("/chat")}
          className="text-sm text-gray-500 hover:text-gray-900 flex items-center gap-1 transition-colors"
        >
          ← 채팅으로 돌아가기
        </button>
      </div>
      <NoticeGenerator />
    </main>
  );
}
