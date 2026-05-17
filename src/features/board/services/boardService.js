/**
 * 게시판(board) 통합 listing API 서비스 레이어.
 *
 * 백엔드 `GET /api/v1/board/posts` 엔드포인트(ADR-0006) 를 호출하여 vote/event
 * 항목을 한 번에 받고, BoardView 가 기대하는 post 형태로 어댑터 매핑한다.
 * mock 데이터는 사용하지 않는다 — 백엔드 listing API 가 단일 진실 공급원.
 */

import { apiClient } from "@/lib/apiClient";

const DEFAULT_LIMIT = 20;

/**
 * BoardItem(백엔드) → BoardView post(프론트엔드) 어댑터.
 * @param {{
 *   type: "vote" | "notice" | "event",
 *   id: number,
 *   title: string,
 *   created_at: string,
 *   creator_id: number | null,
 *   summary: string | null,
 *   is_active: boolean,
 *   payload: Record<string, unknown>,
 * }} item
 * @returns {object} BoardView 의 NoticeForm/VoteForm 가 기대하는 post 객체.
 */
function adaptBoardItem(item) {
  const base = {
    id: item.id,
    type: item.type,
    title: item.title,
    createdAt: item.created_at,
    creatorId: item.creator_id ?? null,
    isActive: item.is_active,
    author: item.author || item.summary || "조직문화팀",
    content: item.content || "",
    payload: item.payload || {},
  };

  if (item.type === "vote") {
    const options = Array.isArray(item.payload?.options)
      ? item.payload.options.map((o) => ({
        id: o.id,
        label: o.title ?? "",
        votes: o.vote_count ?? 0,
      }))
      : [];
    return {
      ...base,
      options,
      category: item.payload?.category ?? null,
      eventId: item.payload?.event?.id ?? item.payload?.event_id ?? item.payload?.event?.event_id ?? null,
      threadId: item.payload?.event?.thread_id ?? item.payload?.thread_id ?? null,
      nextNode: item.payload?.event?.stage ?? item.payload?.event?.status_code ?? item.payload?.next_node ?? null,
      allowAddOption: !!item.payload?.allow_add_option,
      allowMultipleChoice: !!item.payload?.allow_multiple_choice,
    };
  }

  if (item.type === "notice") {
    const typeLower = item.payload?.selected_ai_type?.toLowerCase();
    let contentFromPayload = item.content;
    
    if (!contentFromPayload) {
      if (typeLower === 'polite') contentFromPayload = item.payload.polite_content;
      else if (typeLower === 'cheerful') contentFromPayload = item.payload.cheerful_content;
      else if (typeLower === 'funny') contentFromPayload = item.payload.funny_content;
      else {
        contentFromPayload = 
          item.payload?.polite_content ??
          item.payload?.cheerful_content ??
          item.payload?.funny_content ??
          "";
      }
    }
    
    return { ...base, content: contentFromPayload };
  }

  if (item.type === "event") {
    return { ...base, content: item.payload?.event_name ?? "" };
  }

  if (
    item.type === "task" ||
    item.type === "notice_task" ||
    item.type === "notice_sent" ||
    item.type === "NOTICE_TASK" ||
    item.type === "NOTICE_SENT"
  ) {
    return {
      ...base,
      status: item.status ?? item.payload?.status ?? null,
      polite_content: item.polite_content ?? item.payload?.polite_content ?? item.payload?.polite_comment ?? null,
      cheerful_content: item.cheerful_content ?? item.payload?.cheerful_content ?? item.payload?.cheerful_comment ?? null,
      funny_content: item.funny_content ?? item.payload?.funny_content ?? item.payload?.funny_comment ?? null,
      selected_ai_type: item.selected_ai_type ?? item.payload?.selected_ai_type ?? null,
      eventId: item.event_id ?? item.payload?.event_id ?? item.payload?.id ?? null,
      threadId: item.payload?.thread_id ?? null,
      nextNode: item.payload?.next_node ?? null,
      is_notice_generated: item.is_notice_generated ?? item.payload?.is_notice_generated ?? false,
      vote: item.payload?.vote ? {
        id: item.payload.vote.id,
        title: item.payload.vote.title,
        options: item.payload.vote.options?.map(o => ({
          id: o.id,
          label: o.title,
          votes: o.vote_count
        })) || [],
        isVoted: item.payload.vote.is_voted,
        isActive: item.payload.vote.status === "InProgress",
        category: item.payload.vote.category,
        createdAt: item.payload.vote.created_at,
        author: item.payload.vote.creator_name || "시스템",
        content: item.payload.vote.title, // Use title as content fallback
        event_id: item.payload.id // Link back to event
      } : null
    };
  }

  return base;
}

let isSyncAborted = false;

export const boardService = {
  /** @returns {boolean} */
  getIsSyncAborted: () => isSyncAborted,
  /** @param {boolean} val */
  setSyncAborted: (val) => { isSyncAborted = val; },

  /**
   * 통합 게시글 목록을 조회합니다.
   * @param {{ limit?: number, offset?: number }} [params]
   * @returns {Promise<Array<object>>} BoardView post 객체 배열.
   */
  async getPosts({ limit = DEFAULT_LIMIT, offset = 0 } = {}) {
    isSyncAborted = false; // 새로운 목록 조회 시 중단 플래그 초기화
    const url = `/api/v1/board/posts?limit=${encodeURIComponent(limit)}&offset=${encodeURIComponent(offset)}`;
    const res = await apiClient.get(url);
    if (!res.ok) {
      const errBody = await res.json().catch(() => ({}));
      const error = new Error(errBody.message || `게시글 목록 조회 실패 (HTTP ${res.status})`);
      error.status = res.status;
      error.details = errBody;
      throw error;
    }
    const json = await res.json();
    const items = json?.data?.items ?? [];
    return items.map(adaptBoardItem);
  },

  /**
   * 단건 게시글 상세 조회
   * @param {number|string} postId 게시글 ID
   * @param {string} [type] 도메인 분류 (vote/event/task 등)
   * @returns {Promise<object>} BoardView post 객체.
   */
  async getPostDetail(postId, type) {
    let url = `/api/v1/board/posts/${postId}`;
    if (type) {
      url += `?type=${encodeURIComponent(type)}`;
    }
    const res = await apiClient.get(url);
    if (!res.ok) {
      const errBody = await res.json().catch(() => ({}));
      const error = new Error(errBody.message || `게시글 상세 조회 실패 (HTTP ${res.status})`);
      error.status = res.status;
      error.details = errBody;
      throw error;
    }
    const json = await res.json();
    return adaptBoardItem(json?.data);
  },

  /**
   * 게시글의 투표를 제출합니다.
   * 백엔드는 vote 도메인의 submit 엔드포인트를 사용한다.
   * @param {number|string} postId 투표 ID.
   * @param {number} optionId 선택한 옵션 ID.
   * @param {string|number} userId 투표자 식별자 (username 또는 user.id).
   * @returns {Promise<object>}
   */
  async submitVote(postId, optionId, userId) {
    const rawId = String(postId).replace(/^(vote_|task_|notice_|event_)/, "");
    const res = await apiClient.post(`/api/v1/votes/${rawId}/submit`, {
      option_id: optionId,
      user_id: userId,
    });
    if (!res.ok) {
      const errBody = await res.json().catch(() => ({}));
      const error = new Error(errBody.message || "투표 제출에 실패했습니다.");
      error.status = res.status;
      error.details = errBody;
      throw error;
    }
    return await res.json();
  },

  /**
   * 투표에 새 항목을 추가합니다 (allow_add_option=true 일 때만 호출 가능).
   * 갱신된 옵션 목록을 BoardView 가 기대하는 형태로 매핑해 반환한다.
   * @param {number|string} postId 투표 ID.
   * @param {{ adderId: number|string, title: string }} args
   * @returns {Promise<{ id:number, label:string, votes:number }[]>}
   */
  async addVoteOption(postId, { adderId, title }) {
    const rawId = String(postId).replace(/^(vote_|task_|notice_|event_)/, "");
    const res = await apiClient.post(`/api/v1/votes/${rawId}/options`, {
      adder_id: adderId,
      title,
    });
    if (!res.ok) {
      const errBody = await res.json().catch(() => ({}));
      const error = new Error(errBody.message || "항목 추가에 실패했습니다.");
      error.status = res.status;
      error.details = errBody;
      throw error;
    }
    const json = await res.json();
    const options = Array.isArray(json?.data?.options) ? json.data.options : [];
    return options.map((o) => ({
      id: o.id,
      label: o.title ?? "",
      votes: o.vote_count ?? 0,
    }));
  },

  /**
   * 게시글을 삭제합니다.
   * 백엔드 통합 삭제 API 가 도입되기 전까지는 명시적으로 미지원 에러를 던집니다.
   * @param {number|string} _postId
   * @returns {Promise<never>}
   */
  async deletePost(_postId) {
    throw new Error("게시글 삭제 API 는 아직 백엔드에 구현되어 있지 않습니다.");
  },

  async closeVote(postId) {
    const rawId = String(postId).replace(/^(vote_|task_|notice_|event_)/, "");
    try {
      const res = await apiClient.post(`/api/v1/votes/${rawId}/close`);
      if (!res.ok) {
        const errBody = await res.json().catch(() => ({}));
        const error = new Error(errBody.message || "투표 종료에 실패했습니다.");
        error.status = res.status;
        error.details = errBody;
        throw error;
      }
      const json = await res.json();
      // json.data contains the VoteResponse
      return adaptBoardItem({
        type: "vote",
        ...json.data
      });
    } catch (err) {
      // [Stage 3a Debug] 백엔드 트랜잭션 충돌(500) 및 CORS 누락 대응
      if (err.status === 500 || (err.name === "TypeError" && err.message === "Failed to fetch")) {
        console.error("Backend Transaction Conflict detected (500 or CORS error during 500)");
        throw new Error("서버 부하로 인해 처리가 지연 중입니다. 잠시 후 다시 시도하거나 상태 전이 로직을 점검하세요.");
      }
      throw err;
    }
  },

  /**
   * 차량배차 셋업 (역할 투표 생성).
   * 백엔드는 BaseResponse 로 감싸지 않고 raw payload 를 반환한다.
   * @param {{ group_name: string, creator_id: number, participant_ids?: number[] }} formData
   * @returns {Promise<object>} CarDispatchSetupResponse
   */
  async setupCarDispatch(formData) {
    const res = await apiClient.post("/api/v1/car-dispatch/setup", {
      group_name: formData.group_name,
      creator_id: formData.creator_id,
      participant_ids:
        formData.participant_ids?.length > 0 ? formData.participant_ids : undefined,
    });
    if (!res.ok) {
      const errBody = await res.json().catch(() => ({}));
      const error = new Error(errBody.message || "배차 셋업에 실패했습니다.");
      error.status = res.status;
      error.details = errBody;
      throw error;
    }
    return await res.json();
  },

  /**
   * 차량배차 매칭 실행.
   * 백엔드는 BaseResponse 로 감싸지 않고 raw CarDispatchResponse 를 반환한다.
   * @param {number|string} postId vote_id
   * @returns {Promise<object>} 배차 결과 데이터
   */
  async playCarDispatch(postId) {
    const rawId = String(postId).replace(/^(vote_|task_|notice_|event_)/, "");
    const res = await apiClient.post("/api/v1/car-dispatch/play", {
      vote_id: Number(rawId),
    });
    if (!res.ok) {
      const errBody = await res.json().catch(() => ({}));
      const error = new Error(errBody.message || "차량 배차에 실패했습니다.");
      error.status = res.status;
      error.details = errBody;
      throw error;
    }
    return await res.json();
  },
};
