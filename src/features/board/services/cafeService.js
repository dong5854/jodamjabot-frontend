/**
 * cafeService.js
 * 카페 자동 생성 및 카페 메뉴 기반 투표 생성 API를 담당하는 서비스 레이어.
 * 백엔드 미가용 또는 MOCK_MODE 환경에서는 mock 데이터를 반환합니다.
 */
import { apiClient } from "@/lib/apiClient";
import { MOCK_MODE } from "@/config/mockConfig";
import { userService } from "@/services/api/userService";
import {
  getMockAddedMenuItem,
  getMockCreatedVote,
  getMockEligibleUsers,
  getMockGeneratedCafe,
} from "./mock/mockCafeData";

const MOCK_LATENCY_MS = 1200;
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * @typedef {Object} CafeResponse
 * @property {number} id
 * @property {string} name
 * @property {string|null} address
 * @property {Array<MenuItemResponse>} menu_items
 */
/**
 * @typedef {Object} MenuItemResponse
 * @property {number} id
 * @property {number} cafe_id
 * @property {string} name
 * @property {number|null} price
 * @property {string|null} description
 * @property {string|null} category
 */
/**
 * @typedef {Object} VoteResponse
 * @property {number} id
 * @property {string} title
 * @property {string} end_date
 * @property {boolean} is_anonymous
 * @property {boolean} allow_add_option
 * @property {boolean} allow_multiple_choice
 * @property {number} creator_id
 * @property {number|null} event_id
 * @property {string} status
 * @property {Array<{id:number,title:string,text:string,vote_count:number,voter_ids:string[]}>} options
 */

export const cafeService = {
  /**
   * 참여자 후보로 노출할 사용자 목록을 조회합니다.
   * MOCK_MODE: 고정된 mock 사용자 6명. 실 환경: userService.fetchUsers() (ADMIN 전용).
   * @returns {Promise<Array<{ id: number, username: string, name?: string, group?: string }>>}
   */
  async fetchEligibleUsers() {
    if (MOCK_MODE) {
      await sleep(200);
      return getMockEligibleUsers();
    }
    const users = await userService.fetchUsers();
    return (Array.isArray(users) ? users : []).map((u) => ({
      id: u.id,
      username: u.username,
      name: u.username,
      group: u.group?.name ?? null,
    }));
  },


  /**
   * 카페 이름만으로 LLM 기반 자동 생성된 카페 + 메뉴를 등록합니다.
   * @param {{ name: string }} payload
   * @returns {Promise<CafeResponse>}
   */
  async autoGenerateCafe({ name }) {
    if (MOCK_MODE) {
      await sleep(MOCK_LATENCY_MS);
      return getMockGeneratedCafe(name);
    }

    const res = await apiClient.post("/api/v1/cafes/auto-generate", { name });
    if (!res.ok) {
      const errBody = await res.json().catch(() => ({}));
      const error = new Error(errBody.message || `카페 자동 생성 실패 (HTTP ${res.status})`);
      error.status = res.status;
      error.details = errBody;
      throw error;
    }
    const json = await res.json();
    return json.data ?? json;
  },

  /**
   * 카페에 새 메뉴 항목을 추가합니다.
   * @param {number} cafeId
   * @param {{ name: string, price?: number | null, description?: string | null, category?: string | null }} payload
   * @returns {Promise<MenuItemResponse>}
   */
  async addMenuItem(cafeId, payload) {
    if (MOCK_MODE) {
      await sleep(400);
      return getMockAddedMenuItem(cafeId, payload);
    }

    const res = await apiClient.post(`/api/v1/cafes/${cafeId}/menus`, payload);
    if (!res.ok) {
      const errBody = await res.json().catch(() => ({}));
      const error = new Error(errBody.message || `메뉴 추가 실패 (HTTP ${res.status})`);
      error.status = res.status;
      error.details = errBody;
      throw error;
    }
    const json = await res.json();
    return json.data ?? json;
  },

  /**
   * 카페에서 특정 메뉴 항목을 삭제합니다.
   * @param {number} cafeId
   * @param {number} menuId
   * @returns {Promise<void>}
   */
  async deleteMenuItem(cafeId, menuId) {
    if (MOCK_MODE) {
      await sleep(300);
      return;
    }

    const res = await apiClient.delete(`/api/v1/cafes/${cafeId}/menus/${menuId}`);
    if (!res.ok && res.status !== 204) {
      const errBody = await res.json().catch(() => ({}));
      const error = new Error(errBody.message || `메뉴 삭제 실패 (HTTP ${res.status})`);
      error.status = res.status;
      error.details = errBody;
      throw error;
    }
  },

  /**
   * 등록된 카페의 메뉴를 옵션으로 사용해 투표를 생성합니다.
   * @param {number} cafeId
   * @param {{
   *   title: string,
   *   end_date: string,
   *   is_anonymous: boolean,
   *   allow_add_option: boolean,
   *   allow_multiple_choice: boolean,
   *   creator_id: number,
   *   event_id?: number | null,
   *   category?: string | null,
   * }} payload
   * @param {{ cafe?: CafeResponse }} [mockContext] - MOCK_MODE에서 옵션 구성을 위해 카페 정보가 필요
   * @returns {Promise<VoteResponse>}
   */
  async createVoteFromCafe(cafeId, payload, mockContext = {}) {
    if (MOCK_MODE) {
      await sleep(MOCK_LATENCY_MS);
      return getMockCreatedVote({ cafe: mockContext.cafe ?? { menu_items: [] }, payload });
    }

    const res = await apiClient.post(`/api/v1/cafes/${cafeId}/vote`, payload);
    if (!res.ok) {
      const errBody = await res.json().catch(() => ({}));
      const error = new Error(errBody.message || `카페 메뉴 기반 투표 생성 실패 (HTTP ${res.status})`);
      error.status = res.status;
      error.details = errBody;
      throw error;
    }
    const json = await res.json();
    return json.data ?? json;
  },
};
