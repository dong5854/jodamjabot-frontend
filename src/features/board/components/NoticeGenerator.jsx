import React, { useEffect } from "react";
import { useGenerateNotice } from "@/features/board/hooks/useGenerateNotice";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Wand2, Copy, Check } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * @param {{ className?: string }} props
 */
export function NoticeGenerator({ className }) {
  const { data, isLoading, error, generateNotice } = useGenerateNotice();
  const [copiedIndex, setCopiedIndex] = React.useState(null);

  const mockPayload = {
    event_id: "test-event-uuid-1234",
    confirmed_date: "2026-04-30T19:00:00",
    participant_count: 15,
    location: "강남역 고기집",
    category: "저녁 회식"
  };

  useEffect(() => {
    // 마운트 시 자동 생성 로직이 필요하다면 여기서 호출.
    // 여기서는 사용자가 버튼을 클릭하여 생성하도록 유도합니다.
  }, []);

  const handleCopy = (text, index) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  return (
    <div className={cn("w-full max-w-6xl mx-auto space-y-6", className)}>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-lg shadow-sm border">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">새로운 공지사항 작성</h2>
          <p className="text-gray-500 mt-1">확정된 행사 정보를 바탕으로 다양한 분위기의 공지글을 자동 생성합니다.</p>
        </div>
        <Button 
          onClick={() => generateNotice(mockPayload)} 
          disabled={isLoading}
          className="bg-brand-green hover:bg-brand-green/90 min-w-[140px]"
        >
          {isLoading ? (
            <span className="flex items-center gap-2">
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              생성 중...
            </span>
          ) : (
            <span className="flex items-center gap-2">
              <Wand2 className="w-4 h-4" />
              AI로 3종 생성하기
            </span>
          )}
        </Button>
      </div>

      {error && (
        <div className="p-4 bg-red-50 text-red-600 rounded-md border border-red-200">
          {error}
        </div>
      )}

      {/* 로딩 스켈레톤 */}
      {isLoading && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="flex flex-col min-h-[300px]">
              <CardHeader className="pb-3 border-b border-gray-100">
                <Skeleton className="h-6 w-3/4 mb-2" />
                <Skeleton className="h-4 w-1/2" />
              </CardHeader>
              <CardContent className="pt-6 space-y-3 flex-grow">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-5/6" />
                <Skeleton className="h-4 w-4/5" />
                <Skeleton className="h-4 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* 생성된 결과 */}
      {!isLoading && data && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-in fade-in duration-500 slide-in-from-bottom-4">
          <NoticeCard 
            title="정중한 스타일" 
            description="격식을 차려야 하는 전체 공지에 적합합니다."
            content={data.polite_content} 
            index={0} 
            copiedIndex={copiedIndex} 
            onCopy={handleCopy} 
          />
          <NoticeCard 
            title="발랄한 스타일" 
            description="친근하고 부드러운 분위기의 공지에 적합합니다."
            content={data.cheerful_content} 
            index={1} 
            copiedIndex={copiedIndex} 
            onCopy={handleCopy} 
          />
          <NoticeCard 
            title="재미있는 스타일" 
            description="유머가 필요하거나 가벼운 모임 공지에 적합합니다."
            content={data.funny_content} 
            index={2} 
            copiedIndex={copiedIndex} 
            onCopy={handleCopy} 
          />
        </div>
      )}
    </div>
  );
}

function NoticeCard({ title, description, content, index, copiedIndex, onCopy }) {
  const isCopied = copiedIndex === index;
  
  return (
    <Card className="flex flex-col h-full hover:shadow-md transition-shadow border-0 ring-0 shadow-none bg-transparent rounded-none overflow-hidden">
      <CardHeader className="pb-3 border-b border-gray-50 bg-gray-50/50">
        <div className="flex justify-between items-start">
          <div>
            <CardTitle className="text-lg text-gray-800">{title}</CardTitle>
            <p className="text-sm text-gray-500 mt-1">{description}</p>
          </div>
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={() => onCopy(content, index)}
            className="h-8 w-8 text-gray-500 hover:text-gray-900"
            title="복사하기"
          >
            {isCopied ? <Check className="h-4 w-4 text-green-600" /> : <Copy className="h-4 w-4" />}
          </Button>
        </div>
      </CardHeader>
      <CardContent className="pt-4 flex-grow">
        <div className="bg-gray-50 rounded-md p-4 h-full whitespace-pre-wrap text-sm text-gray-700 leading-relaxed border border-gray-100">
          {content}
        </div>
      </CardContent>
    </Card>
  );
}
