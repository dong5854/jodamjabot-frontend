"use client";

import { MenuRecTaskForm } from "@/features/board/components/forms/MenuRecTaskForm";

export default function TestMenuRecPage() {
    // 폼 렌더링을 위한 임시 목업 데이터
    const mockPost = {
        id: "test-123",
        title: "임시 테스트: 메뉴 추천 Task",
        author: "테스트 관리자",
        status: "MENU_REC",
        createdAt: new Date().toISOString(),
    };

    return (
        <div className="p-8 bg-gray-100 min-h-screen flex items-center justify-center">
            <div className="w-full max-w-2xl h-[700px]">
                <MenuRecTaskForm 
                    post={mockPost} 
                    isAdminMode={true} 
                    onDelete={() => alert("삭제 클릭됨")} 
                />
            </div>
        </div>
    );
}
