"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useUser } from "@/context/UserContext";
import { FormInput } from "@/components/common/FormControls";
import { Search } from "lucide-react";
import { SummaryDashboard } from "@/features/board/components/SummaryDashboard";

export default function NoticesPage() {
    const { userRole, isAuthenticated, isLoading } = useUser();
    const router = useRouter();

    // 권한 검증 훅 단
    useEffect(() => {
        if (!isLoading) {
            if (!isAuthenticated) {
                router.push("/login?redirect=/admin/notices");
            } else if (userRole !== "ADMIN" && userRole !== "CULTURE_MANAGER") {
                alert("접근 권한이 없습니다. 관리자 또는 조직문화담당자만 접근 가능합니다.");
                router.push("/chat");
            }
        }
    }, [isAuthenticated, userRole, isLoading, router]);

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-[50vh]">
                <p className="text-gray-500 animate-pulse">권한 확인 중...</p>
            </div>
        );
    }

    if (!isAuthenticated || (userRole !== "ADMIN" && userRole !== "CULTURE_MANAGER")) {
        return null;
    }

    return (
        <div className="max-w-4xl mx-auto py-8">
            <SummaryDashboard />
        </div>
    );
}
