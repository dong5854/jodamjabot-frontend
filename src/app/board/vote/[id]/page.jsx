"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Loader2, AlertCircle } from "lucide-react";
import { VoteForm } from "@/features/board/components/VoteForm";
import { voteService } from "@/features/board/services/voteService";
import { boardService } from "@/features/board/services/boardService";
import { useUser } from "@/context/UserContext";
import { Button } from "@/components/ui/button";
import { WorkflowDebugMonitor } from "@/components/debug/WorkflowDebugMonitor";

export default function VoteDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { id } = params;
  const { isAdminMode, userId, user } = useUser();

  const [vote, setVote] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // numericUserId calculation (copied from BoardView logic)
  const numericUserId = (() => {
    const candidates = [user?.sub, userId];
    for (const c of candidates) {
      const n = Number(c);
      if (Number.isFinite(n) && n > 0) return n;
    }
    return null;
  })();

  const fetchVote = async () => {
    setIsLoading(true);
    try {
      // boardService.getPosts()의 adaptBoardItem과 유사한 변환이 필요할 수 있으나
      // 일단 voteService.getVote 결과를 그대로 사용해보고 필요시 어댑터 적용
      const response = await voteService.getVote(id);
      
      // BoardView가 기대하는 포맷으로 어댑팅 (boardService.adaptBoardItem 로직 참고)
      const rawVote = response.data;
      console.log("!!! [DEBUG] Full Vote Data (Raw):", rawVote);
      
      // 사용자의 투표 참여 여부 확인 (Backend 제공 값 우선)
      const hasAlreadyVoted = !!rawVote.is_voted;

      const adaptedVote = {
        id: rawVote.id,
        type: "vote",
        title: rawVote.title,
        createdAt: rawVote.created_at || new Date().toISOString(),
        creatorId: rawVote.creator_id,
        isActive: rawVote.status === "InProgress",
        author: rawVote.creator_name || "조직문화팀",
        content: rawVote.extra_data?.meal_type ? `${rawVote.extra_data.meal_type} 회식 일정 투표입니다.` : "",
        options: rawVote.options.map(o => ({
          id: o.id,
          label: o.title,
          votes: o.vote_count
        })),
        category: rawVote.category,
        event_id: rawVote.event_id || rawVote.event?.id, 
        thread_id: rawVote.event?.thread_id,
        status_code: rawVote.event?.status_code,
        allowAddOption: rawVote.allow_add_option,
        allowMultipleChoice: rawVote.allow_multiple_choice,
        isVoted: hasAlreadyVoted
      };
      
      setVote(adaptedVote);
    } catch (err) {
      console.error("투표 로드 실패:", err);
      setError(err?.message || "투표 정보를 불러오는데 실패했습니다.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (id) fetchVote();
  }, [id]);

  const handleDelete = async () => {
    if (!confirm("정말 이 투표를 삭제하시겠습니까?")) return;
    try {
      await boardService.deletePost(id);
      router.push("/board");
    } catch (err) {
      alert(err?.message || "삭제에 실패했습니다.");
    }
  };

  const handleCloseVote = async () => {
    if (!confirm("이 투표를 종료하시겠습니까?")) return;
    try {
      await boardService.closeVote(id);
      fetchVote(); // 상태 갱신
    } catch (err) {
      alert(err?.message || "투표 종료에 실패했습니다.");
    }
  };

  const handleVote = async (postId, optionId) => {
    await boardService.submitVote(postId, optionId, userId);
    fetchVote(); // 투표 후 결과 갱신
  };

  const handleAddOption = async (postId, title) => {
    if (!numericUserId) {
      throw new Error("로그인 정보를 확인할 수 없어 항목을 추가할 수 없습니다.");
    }
    await boardService.addVoteOption(postId, {
      adderId: numericUserId,
      title,
    });
    fetchVote(); // 항목 추가 후 갱신
  };

  const handleCarDispatch = async (postId) => {
    return await boardService.playCarDispatch(postId);
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] py-12 px-4 sm:px-6">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <button 
            onClick={() => router.push("/board")}
            className="p-2 hover:bg-white rounded-full transition-colors text-gray-500 flex items-center gap-2 text-sm font-medium"
          >
            <ArrowLeft className="w-5 h-5" />
            게시판으로 돌아가기
          </button>
        </div>

        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 className="w-10 h-10 text-brand-green animate-spin mb-4" />
            <p className="text-gray-500 animate-pulse">투표 정보를 불러오는 중입니다...</p>
          </div>
        ) : error ? (
          <div className="bg-white p-10 rounded-[32px] shadow-sm border border-red-100 flex flex-col items-center text-center">
            <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mb-4">
              <AlertCircle className="w-8 h-8 text-red-500" />
            </div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">오류가 발생했습니다</h2>
            <p className="text-gray-500 mb-8">{error}</p>
            <Button 
              onClick={() => router.push("/board")}
              className="bg-gray-900 text-white px-8 rounded-xl"
            >
              목록으로 돌아가기
            </Button>
          </div>
        ) : vote ? (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
            {/* Workflow Debug Monitor */}
            <WorkflowDebugMonitor 
              eventId={vote.event_id}
              threadId={vote.thread_id}
              status={vote.status_code}
              nextNode={vote.next_node}
            />

            <VoteForm
              post={vote}
              isAdminMode={isAdminMode}
              onDelete={handleDelete}
              onCloseVote={handleCloseVote}
              onVote={handleVote}
              onAddOption={handleAddOption}
              onCarDispatch={handleCarDispatch}
            />
          </div>
        ) : null}
      </div>
    </div>
  );
}
