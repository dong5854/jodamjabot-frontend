import { useState } from "react";
import { noticeService } from "@/features/board/services/noticeService";

/**
 * 공지사항 생성 상태 및 로직을 관리하는 커스텀 훅.
 * @returns {{
 *   data: { polite_content: string, cheerful_content: string, funny_content: string } | null,
 *   isLoading: boolean,
 *   error: string | null,
 *   generateNotice: Function
 * }}
 */
export function useGenerateNotice() {
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  /**
   * @param {{
   *   event_id: string,
   *   confirmed_date: string,
   *   participant_count: number,
   *   location: string,
   *   category: string
   * }} payload 
   */
  const generateNotice = async (payload) => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await noticeService.generateNotices(payload);
      setData(result);
    } catch (err) {
      setError(err.message || "공지사항 생성 중 오류가 발생했습니다.");
    } finally {
      setIsLoading(false);
    }
  };

  return { data, isLoading, error, generateNotice };
}
