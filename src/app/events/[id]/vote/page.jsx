"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import { voteService } from "@/features/board/services/voteService";
import { feedbackService } from "@/features/feedback/services/feedbackService";
import VoteDetail from "@/features/board/components/VoteDetail";
import { AlertCircle, Loader2, ChevronLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

/**
 * /events/[id]/vote 경로를 처리하는 페이지 컴포넌트.
 * [id] 가 투표 ID인 경우와 행사 ID인 경우를 모두 대응합니다.
 */
export default function EventVotePage() {
  const { id } = useParams();
  const router = useRouter();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchData = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError(null);

    try {
      // 1. 우선 전달된 ID가 직접적인 투표 ID인지 시도 (가장 빠름)
      try {
        const voteRes = await voteService.getVote(id);
        if (voteRes.status === "success" && voteRes.data) {
          setData(voteRes.data);
          setLoading(false);
          return;
        }
      } catch (e) {
        console.log("ID is not a direct vote ID, checking as event ID...");
      }

      // 2. 투표 조회가 실패했다면, 행사 ID로 간주하고 행사 상세 정보를 조회
      const eventData = await feedbackService.getEvent(id);
      
      if (eventData) {
        // 행사의 event_link 필드에서 실제 vote_id를 추출 시도
        // 백엔드 nodes.py 545라인: event_link = f"/vote/{vote.id}"
        if (eventData.event_link && eventData.event_link.includes("/vote/")) {
          const actualVoteId = eventData.event_link.split("/vote/")[1];
          const voteRes = await voteService.getVote(actualVoteId);
          if (voteRes.status === "success" && voteRes.data) {
            setData(voteRes.data);
            setLoading(false);
            return;
          }
        }

        // event_link가 없거나 투표 조회가 안 되는 경우, 
        // EventResponse 자체가 options를 가지고 있으므로 이를 VoteResponse 포맷으로 매핑
        const mappedData = {
          ...eventData,
          // EventResponse.id 는 event_id 이므로, 투표 기능이 동작하려면 
          // 실제 vote_id가 필요함. 하지만 options가 있다면 투표 정보는 있는 것.
          // Fallback: event_id를 그대로 사용 (서버에서 event_id로 투표 조회가 지원되는 경우)
          title: eventData.event_name || eventData.title || "투표",
          status: eventData.status || eventData.status_code || "DATE_VOTING"
        };
        setData(mappedData);
      } else {
        setError("투표 또는 행사 정보를 찾을 수 없습니다.");
      }
    } catch (err) {
      console.error("Fetch error in EventVotePage:", err);
      setError("정보를 불러오는 중 오류가 발생했습니다.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  if (loading) {
    return (
      <main className="flex flex-col items-center justify-center min-h-[80vh] bg-gray-50/50 p-4">
        <Loader2 className="w-12 h-12 text-brand-green animate-spin mb-4" />
        <p className="text-gray-400 font-bold animate-pulse">투표 정보를 불러오고 있습니다...</p>
      </main>
    );
  }

  if (error || !data) {
    return (
      <main className="flex flex-col items-center justify-center min-h-[80vh] bg-gray-50/50 p-4">
        <div className="w-full max-w-md bg-white p-10 rounded-[2.5rem] shadow-2xl border border-gray-100 text-center animate-in fade-in zoom-in-95 duration-300">
          <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-6">
            <AlertCircle className="w-10 h-10 text-red-400" />
          </div>
          <h1 className="text-2xl font-black text-gray-800 mb-3 tracking-tight">투표를 찾을 수 없습니다</h1>
          <p className="text-gray-500 mb-8 leading-relaxed font-medium">
            {error || "해당하는 투표 또는 행사 정보가 존재하지 않거나\\n접근 권한이 없습니다."}
          </p>
          <Button 
            onClick={() => router.push('/chat')}
            className="w-full bg-brand-green hover:bg-emerald-600 text-white font-black h-14 rounded-2xl shadow-xl shadow-brand-green/20 active:scale-[0.98] transition-all"
          >
            메인 채팅으로 돌아가기
          </Button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50/50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto mb-8">
        <button 
          onClick={() => router.back()}
          className="flex items-center gap-2 text-gray-400 hover:text-brand-green font-bold transition-colors group"
        >
          <ChevronLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
          뒤로 가기
        </button>
      </div>
      <div className="animate-in fade-in slide-in-from-bottom-6 duration-700">
        <VoteDetail voteData={data} />
      </div>
    </main>
  );
}
