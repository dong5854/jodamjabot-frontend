import React, { useEffect } from "react";
import { useSummary } from "../hooks/useSummary";
import { SummaryEventCard } from "./SummaryEventCard";

/**
 * 'summary' 검색 시 렌더링되는 대시보드 컴포넌트
 */
export function SummaryDashboard() {
    const {
        events,
        isLoadingEvents,
        eventsError,
        fetchCompletedEvents,
        generateSummary,
        generatingEventId,
        commentsCache,
        generateError
    } = useSummary();

    useEffect(() => {
        fetchCompletedEvents();
    }, [fetchCompletedEvents]);

    if (isLoadingEvents) {
        return (
            <div className="space-y-6">
                {[1, 2, 3].map(n => (
                    <div key={n} className="h-32 rounded-xl bg-gray-100 animate-pulse border border-gray-200" />
                ))}
            </div>
        );
    }

    if (eventsError) {
        return (
            <div className="text-center py-12 text-red-500 bg-red-50 border border-red-200 rounded-lg">
                {eventsError}
            </div>
        );
    }

    if (events.length === 0) {
        return (
            <div className="text-center py-12 text-gray-500 border-2 border-dashed border-gray-200 rounded-lg">
                완료된 행사가 없습니다.
            </div>
        );
    }

    return (
        <div className="space-y-8 animate-in fade-in duration-500 slide-in-from-bottom-4">
            <div className="space-y-6">
                {events.map(event => (
                    <SummaryEventCard
                        key={event.id}
                        event={event}
                        onGenerate={() => generateSummary(event.id)}
                        isGenerating={generatingEventId === event.id}
                        comments={commentsCache[event.id]}
                        error={generatingEventId === event.id ? generateError : null}
                    />
                ))}
            </div>
        </div>
    );
}
