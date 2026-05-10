import { MOCK_MODE } from "@/config/mockConfig";
// Mock 데이터가 사라졌으므로 임시로 빈 데이터 할당
const mockCompletedEvents = [];
const mockSummaryComments = {};
const MOCK_DELAY = 500;

/**
 * @typedef {Object} AiCommentResponse
 * @property {number} id
 * @property {number} event_id
 * @property {string} polite_comment
 * @property {string} cheerful_comment
 * @property {string} funny_comment
 * @property {string} created_at
 */

/**
 * 백엔드에서 제공하는 이벤트를 조회하고 코멘트를 생성하는 Service
 */
export const summaryService = {
    /**
     * 완료된 행사 목록(상태가 COMPLETED)을 조회합니다.
     * @returns {Promise<Array>}
     */
    async getCompletedEvents() {
        if (MOCK_MODE) {
            return new Promise((resolve) => {
                setTimeout(() => {
                    resolve(mockCompletedEvents);
                }, MOCK_DELAY);
            });
        }

        try {
            const response = await fetch("/api/v1/events/completed", {
                method: "GET",
                headers: {
                    "Content-Type": "application/json",
                },
            });

            if (!response.ok) {
                throw new Error("완료된 행사를 불러오는 데 실패했습니다.");
            }

            const json = await response.json();
            return json.data || [];
        } catch (error) {
            console.error("getCompletedEvents error:", error);
            throw error;
        }
    },

    /**
     * 특정 행사의 AI 공지 코멘트를 생성 및 조회합니다.
     * 항상 캐시를 무시하고 최신 결과를 반환하도록 설정합니다.
     * @param {number|string} eventId 
     * @returns {Promise<AiCommentResponse>}
     */
    async getEventSummary(eventId) {
        if (MOCK_MODE) {
            return new Promise((resolve, reject) => {
                setTimeout(() => {
                    const comments = mockSummaryComments[eventId];
                    if (comments) {
                        resolve(comments);
                    } else {
                        reject(new Error("해당 이벤트의 공지를 생성할 수 없습니다."));
                    }
                }, MOCK_DELAY + 1000); // 생성 지연 시뮬레이션
            });
        }

        try {
            // 캐시 무시를 위해 timestamp 쿼리 추가
            const timestamp = new Date().getTime();
            const response = await fetch(`/api/v1/events/${eventId}/summary?_t=${timestamp}`, {
                method: "GET",
                headers: {
                    "Content-Type": "application/json",
                    "Cache-Control": "no-cache",
                    "Pragma": "no-cache"
                },
                cache: "no-store"
            });

            if (!response.ok) {
                throw new Error("AI 공지 코멘트 생성에 실패했습니다.");
            }

            const json = await response.json();
            return json.data;
        } catch (error) {
            console.error("getEventSummary error:", error);
            throw error;
        }
    },

    /**
     * 특정 행사의 AI 공지 코멘트가 존재하는지 확인하고, 존재하면 조회합니다.
     * @param {number|string} eventId 
     * @returns {Promise<AiCommentResponse|null>}
     */
    async checkEventSummary(eventId) {
        if (MOCK_MODE) {
            return new Promise((resolve) => {
                setTimeout(() => {
                    resolve(mockSummaryComments[eventId] || null);
                }, MOCK_DELAY);
            });
        }

        try {
            const timestamp = new Date().getTime();
            const response = await fetch(`/api/v1/events/${eventId}/ai_comment?_t=${timestamp}`, {
                method: "GET",
                headers: {
                    "Content-Type": "application/json",
                    "Cache-Control": "no-cache",
                    "Pragma": "no-cache"
                },
                cache: "no-store"
            });

            if (!response.ok) {
                // If the endpoint fails or doesn't exist, return null
                return null;
            }

            const json = await response.json();
            return json.data || null;
        } catch (error) {
            console.error("checkEventSummary error:", error);
            return null;
        }
    }
};
