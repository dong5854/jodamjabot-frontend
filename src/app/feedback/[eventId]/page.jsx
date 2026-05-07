"use client";

import { useFeedback } from "@/features/feedback/hooks/useFeedback";
import { ThumbsUp, ThumbsDown, CheckCircle, Calendar, MapPin, Utensils, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

export default function FeedbackPage({ params }) {
  const { eventId } = params;
  const {
    isLiked,
    setIsLiked,
    comment,
    setComment,
    isSubmitting,
    isSuccess,
    error,
    eventInfo,
    isLoading,
    handleSubmit,
  } = useFeedback(eventId);

  if (isLoading) {
    return (
      <main className="flex flex-col items-center justify-center flex-grow h-full bg-gray-50 px-4 pt-12 pb-24">
        <div className="text-gray-500 animate-pulse">행사 정보를 불러오고 있습니다...</div>
      </main>
    );
  }

  if (error === "행사 정보가 없습니다.") {
    return (
      <main className="flex flex-col items-center justify-center flex-grow h-full bg-gray-50 px-4 pt-12 pb-24">
        <div className="w-full max-w-2xl px-4 flex flex-col items-center text-center bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
          <AlertCircle className="w-16 h-16 text-red-400 mb-4" />
          <h1 className="text-2xl font-bold text-gray-700 mb-2">행사 정보가 없습니다</h1>
          <p className="text-gray-500">
            요청하신 행사 정보를 찾을 수 없습니다. 올바른 링크인지 확인해 주세요.
          </p>
          <Button 
            onClick={() => window.location.href = '/'}
            className="mt-6 bg-gray-100 text-gray-600 hover:bg-gray-200 border-none shadow-none"
          >
            홈으로 돌아가기
          </Button>
        </div>
      </main>
    );
  }

  if (isSuccess) {
    return (
      <main className="flex flex-col items-center justify-center flex-grow h-full bg-gray-50 px-4 pt-12 pb-24">
        <div className="w-full max-w-2xl px-4 flex flex-col items-center text-center bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
          <CheckCircle className="w-16 h-16 text-brand-green mb-4" />
          <h1 className="text-2xl font-bold text-gray-700 mb-2">피드백 제출 완료!</h1>
          <p className="text-gray-500">
            행사에 참여해 주시고 소중한 의견을 남겨주셔서 감사합니다.
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="flex flex-col items-center flex-grow h-full bg-gray-50 px-4 pt-8 pb-24">
      <div className="w-full max-w-2xl flex flex-col items-center">
        <div className="mb-8 text-center">
          <h1 className="text-2xl md:text-3xl font-bold text-gray-700">
            행사는 <span className="bg-gradient-to-r from-brand-green to-brand-yellow bg-clip-text text-transparent font-extrabold">어떠셨나요?</span>
          </h1>
          <p className="text-gray-500 mt-2">
            참여자님의 소중한 피드백이 다음 행사를 더욱 풍성하게 만듭니다.
          </p>
        </div>

        {eventInfo && (
          <div className="w-full bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden mb-8">
            <div className="bg-gradient-to-r from-brand-green/10 to-brand-yellow/10 px-6 py-4 border-b border-gray-50">
              <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                {eventInfo.event_name}
              </h2>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-sm text-gray-600">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-brand-green/10 flex items-center justify-center flex-shrink-0 text-brand-green">
                    <Calendar className="w-4 h-4" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-xs text-gray-400">일시</span>
                    <span className="font-medium text-gray-900 leading-tight mt-0.5">
                      {eventInfo.final_date || `${eventInfo.target_month}월`} {eventInfo.meal_type === "LUNCH" ? "점심" : "저녁"}
                    </span>
                  </div>
                </div>
                
                {eventInfo.final_restaurant && (
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center flex-shrink-0 text-blue-500">
                      <MapPin className="w-4 h-4" />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-xs text-gray-400">장소</span>
                      <span className="font-medium text-gray-900 leading-tight mt-0.5">{eventInfo.final_restaurant}</span>
                    </div>
                  </div>
                )}
                
                {eventInfo.final_menu && (
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-orange-50 flex items-center justify-center flex-shrink-0 text-orange-500">
                      <Utensils className="w-4 h-4" />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-xs text-gray-400">메뉴</span>
                      <span className="font-medium text-gray-900 leading-tight mt-0.5">{eventInfo.final_menu}</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="w-full flex flex-col gap-6 bg-white p-6 sm:p-8 rounded-2xl shadow-sm border border-gray-100">
          <div className="flex flex-col gap-3">
            <label className="text-base font-semibold text-gray-700">1. 전반적인 만족도</label>
            <div className="flex gap-4">
              <button
                type="button"
                onClick={() => setIsLiked(true)}
                className={`flex-1 flex flex-col items-center justify-center py-6 rounded-xl border-2 transition-all ${
                  isLiked === true
                    ? "border-brand-green bg-brand-green/10 text-brand-green"
                    : "border-gray-200 bg-gray-50 text-gray-500 hover:border-brand-green/50 hover:bg-brand-green/5"
                }`}
              >
                <ThumbsUp className="w-8 h-8 mb-2" />
                <span className="font-medium">좋았어요</span>
              </button>
              <button
                type="button"
                onClick={() => setIsLiked(false)}
                className={`flex-1 flex flex-col items-center justify-center py-6 rounded-xl border-2 transition-all ${
                  isLiked === false
                    ? "border-red-500 bg-red-50 text-red-500"
                    : "border-gray-200 bg-gray-50 text-gray-500 hover:border-red-300 hover:bg-red-50"
                }`}
              >
                <ThumbsDown className="w-8 h-8 mb-2" />
                <span className="font-medium">아쉬웠어요</span>
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <label className="text-base font-semibold text-gray-700">2. 한줄평을 남겨주세요</label>
            <Textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="행사에서 좋았던 점이나 개선이 필요한 점을 자유롭게 적어주세요."
              className="min-h-[120px] resize-none border-gray-200 focus-visible:ring-brand-green bg-gray-50"
            />
          </div>

          {error && <p className="text-sm text-red-500 font-medium text-center">{error}</p>}

          <Button
            type="submit"
            disabled={isSubmitting}
            className={cn(
              "w-full !h-[46px] mt-2 rounded-xl font-semibold text-base text-white",
              "bg-gradient-to-r from-brand-green to-emerald-500",
              "hover:from-brand-green/90 hover:to-emerald-500/90",
              "transition-all duration-200 shadow-sm",
              "disabled:opacity-60 disabled:cursor-not-allowed"
            )}
          >
            {isSubmitting ? "제출 중..." : "피드백 제출하기"}
          </Button>
        </form>
      </div>
    </main>
  );
}
