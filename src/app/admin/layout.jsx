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
      <nav className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <span className="text-xl font-bold text-indigo-600">조담자봇 관리자</span>
            </div>
            <div className="flex items-center space-x-4">
              <button
                onClick={() => {
                  if (typeof window !== "undefined" && window.history.length > 1) {
                    router.back();
                  } else {
                    router.push("/board");
                  }
                }}
                className="text-gray-600 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium"
              >
                사용자 모드로 이동
              </button>
            </div>
          </div>
        </div>
      </nav>
      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        {children}
      </main>
    </div>
  );
}
