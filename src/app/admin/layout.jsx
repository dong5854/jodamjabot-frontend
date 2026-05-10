"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useUser } from "@/context/UserContext";

export default function AdminLayout({ children }) {
  const { userRole, isAuthenticated, isLoading } = useUser();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading) {
      if (!isAuthenticated) {
        router.push("/login?redirect=/admin");
      } else if (userRole !== "ADMIN" && userRole !== "CULTURE_MANAGER" && userRole !== "CHANGE_MANAGER") {
        alert("접근 권한이 없습니다. 관리자만 접근 가능합니다.");
        router.push("/chat");
      }
    }
  }, [isAuthenticated, userRole, isLoading, router]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-gray-500">권한 확인 중...</p>
      </div>
    );
  }

  // 로딩이 끝났고 권한이 있는 경우에만 렌더링
  if (!isAuthenticated || (userRole !== "ADMIN" && userRole !== "CULTURE_MANAGER" && userRole !== "CHANGE_MANAGER")) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <main className="w-full max-w-2xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <span className="text-xl font-bold text-indigo-600">Board Admin</span>
          <button
            onClick={() => {
              if (typeof window !== "undefined" && window.history.length > 1) {
                router.back();
              } else {
                router.push("/board");
              }
            }}
            className="text-xs font-medium text-gray-400 hover:text-gray-600 transition-colors underline-offset-4 hover:underline"
          >
            Back to User Mode
          </button>
        </div>
        {children}
      </main>
    </div>
  );
}
