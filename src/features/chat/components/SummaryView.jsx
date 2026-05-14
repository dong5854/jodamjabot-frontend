"use client";

import { useSummary } from "../hooks/useSummary";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export function SummaryView() {
  const {
    events,
    isLoadingEvents,
    eventsError,
    selectedEventId,
    comments,
    isLoadingComments,
    commentsError,
    handleSelectEvent
  } = useSummary();

  return (
    <div className="flex flex-col h-full w-full max-w-4xl mx-auto p-4 md:p-6 overflow-y-auto">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">행사 완료 내역</h2>
        <p className="text-gray-500">완료된 행사를 선택하여 맞춤형 AI 공지 코멘트를 확인하세요.</p>
      </div>

      {/* 이벤트 리스트 섹션 */}
      <div className="mb-10">
        <h3 className="text-xl font-semibold mb-4">내 행사 목록</h3>
        {isLoadingEvents ? (
          <div className="space-y-3">
            <Skeleton className="h-20 w-full rounded-xl" />
            <Skeleton className="h-20 w-full rounded-xl" />
          </div>
        ) : eventsError ? (
          <div className="p-4 bg-red-50 text-red-600 rounded-lg">{eventsError}</div>
        ) : events.length === 0 ? (
          <div className="p-8 text-center bg-gray-50 rounded-xl border border-gray-100">
            <p className="text-gray-500">완료된 행사가 없습니다.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {events.map((event) => (
              <Card 
                key={event.id} 
                className={`cursor-pointer transition-all hover:shadow-md ${selectedEventId === event.id ? 'ring-2 ring-brand-green border-brand-green' : ''}`}
                onClick={() => handleSelectEvent(event.id)}
              >
                <CardHeader className="p-4">
                  <div className="flex justify-between items-start">
                    <CardTitle className="text-lg">{event.event_name}</CardTitle>
                    <span className="px-2 py-1 text-xs bg-gray-100 text-gray-600 rounded-full font-medium">
                      {event.meal_type === "LUNCH" ? "점심" : "저녁"}
                    </span>
                  </div>
                  <CardDescription>
                    {event.final_date ? event.final_date : "일자 미정"} | {event.final_restaurant || "식당 미정"}
                  </CardDescription>
                </CardHeader>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* 코멘트 결과 섹션 */}
      {selectedEventId && (
        <div className="mt-4 pt-6 border-t border-gray-200">
          <h3 className="text-xl font-semibold mb-6 flex items-center gap-2">
            AI 추천 공지 코멘트
            {isLoadingComments && <span className="text-sm font-normal text-brand-green animate-pulse">생성 중...</span>}
          </h3>

          {isLoadingComments ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[1, 2, 3].map(i => (
                <Card key={i} className="flex flex-col">
                  <CardHeader>
                    <Skeleton className="h-6 w-1/2 mb-2" />
                  </CardHeader>
                  <CardContent>
                    <Skeleton className="h-24 w-full" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : commentsError ? (
            <div className="p-4 bg-red-50 text-red-600 rounded-lg">{commentsError}</div>
          ) : comments ? (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* 정중한 무드 */}
              <Card className="flex flex-col border-blue-100 bg-gradient-to-b from-blue-50/50 to-white">
                <CardHeader>
                  <CardTitle className="text-blue-700 flex items-center gap-2 text-lg font-semibold">
                    <span>👔</span> 정중한 톤
                  </CardTitle>
                </CardHeader>
                <CardContent className="flex-grow whitespace-pre-wrap text-sm text-gray-700 leading-relaxed font-medium">
                  {comments.polite_comment || comments.polite_content}
                </CardContent>
              </Card>

              {/* 발랄한 무드 */}
              <Card className="flex flex-col border-pink-100 bg-gradient-to-b from-pink-50/50 to-white">
                <CardHeader>
                  <CardTitle className="text-pink-600 flex items-center gap-2 text-lg font-semibold">
                    <span>✨</span> 발랄한 톤
                  </CardTitle>
                </CardHeader>
                <CardContent className="flex-grow whitespace-pre-wrap text-sm text-gray-700 leading-relaxed font-medium">
                  {comments.cheerful_comment || comments.cheerful_content}
                </CardContent>
              </Card>

              {/* 웃긴 무드 */}
              <Card className="flex flex-col border-orange-100 bg-gradient-to-b from-orange-50/50 to-white">
                <CardHeader>
                  <CardTitle className="text-orange-600 flex items-center gap-2 text-lg font-semibold">
                    <span>😎</span> 유쾌한 톤
                  </CardTitle>
                </CardHeader>
                <CardContent className="flex-grow whitespace-pre-wrap text-sm text-gray-700 leading-relaxed font-medium">
                  {comments.funny_comment || comments.funny_content}
                </CardContent>
              </Card>
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}
