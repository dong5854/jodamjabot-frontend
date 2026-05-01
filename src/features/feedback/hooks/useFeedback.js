import { useState } from "react";
import { feedbackService } from "../services/feedbackService";

export const useFeedback = (eventId) => {
  const [isLiked, setIsLiked] = useState(null); // true: Like, false: Dislike, null: Unselected
  const [comment, setComment] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e?.preventDefault();
    if (isLiked === null) {
      setError("행사 호감도를 선택해주세요 (Like / Dislike).");
      return;
    }
    if (!comment.trim()) {
      setError("한줄평을 작성해주세요.");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      await feedbackService.submitFeedback(eventId, {
        is_liked: isLiked,
        comment: comment.trim(),
      });
      setIsSuccess(true);
    } catch (err) {
      setError(err.message || "피드백 제출 중 오류가 발생했습니다.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    isLiked,
    setIsLiked,
    comment,
    setComment,
    isSubmitting,
    isSuccess,
    error,
    handleSubmit,
  };
};
