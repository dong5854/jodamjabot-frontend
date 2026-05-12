import { apiClient } from "@/lib/apiClient";

/**
 * AI 공지 선택 및 조회 관련 API 서비스
 */
export const noticeSelectionService = {
    /**
     * 특정 행사의 AI 공지 코멘트가 존재하는지 확인합니다.
     * @param {number|string} eventId 
     * @returns {Promise<object|null>}
     */
    async getExistingSummary(eventId) {
        const res = await apiClient.get(`/api/v1/events/${eventId}/ai_comment`);
        if (!res.ok) {
            return null;
        }
        const json = await res.json();
        return json.data || null;
    },

    /**
     * 특정 행사의 AI 공지 코멘트를 신규 생성(또는 조회)합니다.
     * @param {number|string} eventId 
     * @returns {Promise<object>}
     */
    async generateSummary(eventId) {
        const res = await apiClient.get(`/api/v1/events/${eventId}/summary`);
        if (!res.ok) {
            throw new Error("AI 공지 코멘트 생성에 실패했습니다.");
        }
        const json = await res.json();
        return json.data;
    },

    /**
     * 최종 선택된 공지 타입을 업데이트합니다. (PATCH)
     * @param {number|string} eventId 
     * @param {string} selectedType ('polite', 'cheerful', 'funny')
     * @returns {Promise<object>}
     */
    async selectNoticeType(eventId, selectedType) {
        const res = await apiClient.patch(`/api/v1/events/${eventId}/notices/select`, {
            selected_ai_type: selectedType.toUpperCase()
        });
        if (!res.ok) {
            const errBody = await res.json().catch(() => ({}));
            throw new Error(errBody.message || "공지 선택 업데이트에 실패했습니다.");
        }
        const json = await res.json();
        return json.data;
    }
};
