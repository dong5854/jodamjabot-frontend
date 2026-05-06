import { apiClient } from "@/lib/apiClient";
import { MOCK_MODE } from "@/config/mockConfig";

const MOCK_VOTE_KEY = (voteId) => `mockVote:${voteId}`;

const readMockVote = (voteId) => {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(MOCK_VOTE_KEY(voteId));
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

const writeMockVote = (voteId, vote) => {
  if (typeof window === "undefined") return;
  try {
    sessionStorage.setItem(MOCK_VOTE_KEY(voteId), JSON.stringify(vote));
  } catch {
    // sessionStorage 사용 불가시 무시
  }
};

/**
 * 투표 관련 API 통신을 담당하는 서비스
 */
export const voteService = {
  /**
   * 투표 상세 정보 조회
   * @param {string|number} voteId - 투표 고유 ID
   * @returns {Promise<BaseResponse<VoteResponse>>}
   */
  async getVote(voteId) {
    if (MOCK_MODE) {
      const cached = readMockVote(voteId);
      if (cached) {
        return { status: "success", message: "투표 조회 성공", data: cached };
      }
    }

    try {
      const response = await apiClient.get(`/api/v1/votes/${voteId}`);
      if (!response.ok) throw new Error("네트워크 응답이 올바르지 않습니다.");
      return await response.json();
    } catch (error) {
      throw error;
    }
  },

  /**
   * 투표에 새 항목 추가 (참여자 항목 추가가 허용된 경우)
   * @param {string|number} voteId
   * @param {{ adder_id: number, title: string }} payload
   * @returns {Promise<BaseResponse<VoteResponse>>}
   */
  async addOption(voteId, payload) {
    if (MOCK_MODE) {
      const vote = readMockVote(voteId);
      if (vote) {
        const lastId = vote.options.at(-1)?.id ?? Number(voteId) * 100;
        const nextOption = {
          id: lastId + 1,
          title: payload.title,
          text: payload.title,
          vote_count: 0,
          voter_ids: [],
        };
        const updated = { ...vote, options: [...vote.options, nextOption] };
        writeMockVote(voteId, updated);
        return { status: "success", message: "항목이 추가되었습니다.", data: updated };
      }
    }

    const response = await apiClient.post(`/api/v1/votes/${voteId}/options`, payload);
    if (!response.ok) {
      const errorBody = await response.json().catch(() => ({}));
      const error = new Error(errorBody.message || "항목 추가에 실패했습니다.");
      error.status = response.status;
      error.details = errorBody;
      throw error;
    }
    return await response.json();
  },

  /**
   * 투표 제출 (기존 submit_vote 엔드포인트 활용)
   * @param {string|number} voteId - 투표 고유 ID
   * @param {number} optionId - 선택한 항목 ID
   * @param {string|number} userId - 사용자 식별자
   * @returns {Promise<BaseResponse<object>>}
   */
  async submitVote(voteId, optionId, userId) {
    const endpoint = `/api/v1/votes/${voteId}/submit`;

    try {
      const response = await apiClient.post(endpoint, {
        option_id: optionId,
        user_id: userId,
        category: "schedule"
      });

      if (!response.ok) {
        // 백엔드 에러 응답 파싱 (BaseResponse 구조)
        const errorBody = await response.json().catch(() => ({}));
        const error = new Error(errorBody.message || "서버 응답 오류");
        error.status = response.status;
        error.details = errorBody;
        throw error;
      }

      return await response.json();
    } catch (error) {
      throw error;
    }
  },

  /**
   * 행사 상태 업데이트 (관리자용)
   * @param {string|number} eventId - 행사 고유 ID
   * @param {string} status - 변경할 상태 (DATE_CONFIRMED, CANCELED 등)
   * @param {object} [data] - 추가 데이터 (result_option_id, result_title 등)
   * @returns {Promise<BaseResponse<object>>}
   */
  async updateEventStatus(eventId, status, data = {}) {
    const endpoint = `/api/v1/events/${eventId}`;
    const payload = {
      status: status,
      result_option_id: data?.result_option_id || null,
      result_title: data?.result_title || null
    };

    // 토큰 취득 및 헤더 주입 로직 (요청 사항 반영)
    const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;
    const options = token ? { headers: { Authorization: `Bearer ${token}` } } : {};

    try {
      const response = await apiClient.patch(endpoint, payload, options);

      if (!response.ok) {
        const errorBody = await response.json().catch(() => ({}));
        const err = new Error(errorBody.message || "상태 업데이트 실패");
        err.response = { data: errorBody, status: response.status };
        throw err;
      }

      return await response.json();
    } catch (error) {
      throw error;
    }
  }
};
