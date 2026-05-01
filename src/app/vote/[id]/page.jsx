"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { voteService } from "@/features/board/services/voteService";
import VoteDetail from "@/features/board/components/VoteDetail";

export default function VotePage() {
  const params = useParams();
  const voteId = params.id;

  const [voteData, setVoteData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadVote() {
      try {
        const response = await voteService.getVote(voteId);
        if (response.status === "success" && response.data) {
          setVoteData(response.data);
        }
      } catch (error) {
        console.error("Failed to load vote:", error);
      } finally {
        setIsLoading(false);
      }
    }
    if (voteId) {
      loadVote();
    }
  }, [voteId]);

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-gray-50">
        <div className="w-8 h-8 border-4 border-[#2ecc71] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!voteData) {
    return (
      <div className="flex h-screen items-center justify-center bg-gray-50">
        <div className="text-gray-500">투표 정보를 찾을 수 없습니다.</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <VoteDetail voteData={voteData} />
    </div>
  );
}
