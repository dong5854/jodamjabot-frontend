"use client";

import React, { useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { useSelectNotice } from "@/features/board/hooks/useSelectNotice";
import { NoticeSentTaskForm } from "@/features/board/components/forms/NoticeSentTaskForm";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Sparkles, ArrowLeft } from "lucide-react";

export default function EventNoticesPage() {
    const params = useParams();
    const router = useRouter();
    const eventId = params.id;

    const {
        notice,
        isLoading,
        isSelecting,
        error,
        loadNotice,
        selectNotice
    } = useSelectNotice();

    // SEO 타이틀 세팅 및 데이터 로드
    useEffect(() => {
        document.title = "AI 공지 선택 | Jodam";
        if (eventId) {
            loadNotice(eventId);
        }
    }, [eventId, loadNotice]);

    const handleSelect = async (type) => {
        if (isSelecting) return;
        try {
            await selectNotice(eventId, type);
            // Redirect to board with change agent mode enabled on success
            router.push("/board?admin=true");
        } catch (err) {
            alert(err.message || "공지 선택 중 오류가 발생했습니다.");
        }
    };

    if (isLoading) {
        return (
            <main className="w-full max-w-6xl mx-auto px-4 py-8 space-y-6">
                <div className="flex items-center gap-4">
                    <Skeleton className="h-9 w-24" />
                    <Skeleton className="h-9 w-64" />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8" aria-live="polite">
                    {[1, 2, 3].map((n) => (
                        <Card key={n} className="h-96 border-gray-150">
                            <CardHeader className="space-y-2">
                                <Skeleton className="h-6 w-1/3" />
                                <Skeleton className="h-4 w-1/2" />
                            </CardHeader>
                            <CardContent className="space-y-2">
                                <Skeleton className="h-4 w-full" />
                                <Skeleton className="h-4 w-5/6" />
                                <Skeleton className="h-4 w-4/5" />
                            </CardContent>
                            <CardFooter>
                                <Skeleton className="h-10 w-full" />
                            </CardFooter>
                        </Card>
                    ))}
                </div>
            </main>
        );
    }

    if (error) {
        return (
            <main className="w-full max-w-2xl mx-auto px-4 py-16 text-center">
                <Card className="border-red-200 bg-red-50/50 p-6">
                    <CardHeader>
                        <CardTitle className="text-red-600 font-bold">오류가 발생했습니다</CardTitle>
                        <CardDescription className="text-red-500 mt-2">{error}</CardDescription>
                    </CardHeader>
                    <CardFooter className="justify-center gap-4 mt-4">
                        <Button variant="outline" onClick={() => router.push("/board")} className="flex items-center gap-2">
                            <ArrowLeft className="w-4 h-4" /> 목록으로 돌아가기
                        </Button>
                        <Button onClick={() => loadNotice(eventId)} className="bg-brand-green hover:bg-brand-green/90 text-white">
                            다시 시도
                        </Button>
                    </CardFooter>
                </Card>
            </main>
        );
    }

    return (
        <main className="w-full max-w-4xl mx-auto px-4 py-8 space-y-8 animate-in fade-in duration-500">
            {/* 상단 네비게이션 및 헤더 */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-gray-150">
                <div className="space-y-1">
                    <button 
                        onClick={() => router.push("/board")}
                        className="flex items-center gap-1 text-sm font-semibold text-gray-500 hover:text-brand-green transition-colors mb-2 group"
                    >
                        <ArrowLeft className="w-4 h-4 transform group-hover:-translate-x-1 transition-transform" />
                        게시판 목록
                    </button>
                    <div className="flex items-center gap-2">
                        <Sparkles className="w-6 h-6 text-brand-green animate-pulse" />
                        <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight">AI 공지 스타일 선택</h1>
                    </div>
                    <p className="text-sm text-gray-500">생성된 3가지 톤앤매너 중 우리 파트에 가장 적합한 공지 글을 선택해 주세요.</p>
                </div>
            </div>

            {/* 카드 리스트 그리드 */}
            <NoticeSentTaskForm
                notice={notice}
                isSelecting={isSelecting}
                onSelectNotice={handleSelect}
            />
        </main>
    );
}

