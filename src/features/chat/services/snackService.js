import { apiClient } from "@/lib/apiClient";

/**
 * 가격 문자열을 표시용으로 정리합니다.
 * @param {unknown} price
 * @returns {string | null}
 */
export function formatSnackPrice(price) {
    if (price == null || price === "") return null;
    const raw = String(price).trim();
    if (/원\s*$/.test(raw)) return raw;
    const digits = raw.replace(/[^\d]/g, "");
    if (digits && /^\d+$/.test(digits)) {
        return `${Number(digits).toLocaleString("ko-KR")}원`;
    }
    return `${raw}원`;
}

/**
 * @param {Response} response
 * @param {string} fallback
 */
async function throwIfNotOk(response, fallback) {
    if (response.ok) return;
    const errorJson = await response.json().catch(() => ({}));
    const detail = errorJson.detail ?? errorJson.message;
    const detailText = Array.isArray(detail)
        ? detail.map((d) => d.msg ?? String(d)).join(", ")
        : detail;
    throw new Error(detailText || fallback);
}

export const snackService = {
    /**
     * 사용자 발화로 트렌드 간식 3종을 검색·분석합니다.
     * @param {string} userMessage
     */
    async discover(userMessage) {
        const response = await apiClient.post("/api/v1/snack/discover", {
            user_message: userMessage,
        });
        await throwIfNotOk(response, "간식 추천 요청에 실패했습니다. 잠시 후 다시 시도해 주세요.");

        const body = await response.json();
        const data = body.data ?? body;
        const items = data?.items ?? [];

        if (items.length === 0) {
            return {
                variant: "text",
                content: "추천할 간식을 찾지 못했습니다. 다른 조건으로 다시 말씀해 주세요.",
            };
        }

        return {
            variant: "snack_discover",
            listType: "discover",
            title: `최근 트렌드 간식 ${items.length}가지를 찾았어요!`,
            subtitle: "아래 항목을 참고해 보세요.",
            items,
        };
    },

    /** @returns {Promise<Array<{ id: number, snack_name: string }>>} */
    async listAll() {
        const response = await apiClient.get("/api/v1/snack/all");
        await throwIfNotOk(response, "전체 과자 목록을 불러오지 못했습니다.");
        const body = await response.json();
        const data = body.data ?? body;
        return data?.items ?? [];
    },

    /** @returns {Promise<object>} SnackListItem */
    async getById(snackId) {
        const response = await apiClient.get(`/api/v1/snack/${snackId}`);
        await throwIfNotOk(response, "과자 정보를 불러오지 못했습니다.");
        const body = await response.json();
        return body.data ?? body;
    },

    /** @returns {Promise<Array<object>>} */
    async listBookmarked() {
        const response = await apiClient.get("/api/v1/snack/bookmarked");
        await throwIfNotOk(response, "찜한 과자 목록을 불러오지 못했습니다.");
        const body = await response.json();
        const data = body.data ?? body;
        return data?.items ?? [];
    },

    /** @returns {Promise<Array<object>>} 최근 저장 최대 5건 */
    async listRecent() {
        const response = await apiClient.get("/api/v1/snack/recent");
        await throwIfNotOk(response, "최근 과자 목록을 불러오지 못했습니다.");
        const body = await response.json();
        const data = body.data ?? body;
        return data?.items ?? [];
    },

    /** @returns {Promise<{ deleted_count: number }>} */
    async deleteNonBookmarked() {
        const response = await apiClient.delete("/api/v1/snack/non-bookmarked");
        await throwIfNotOk(response, "저장 목록 삭제에 실패했습니다.");
        const body = await response.json();
        const data = body.data ?? body;
        return data;
    },

    /**
     * 북마크(찜) 여부를 변경합니다.
     * @param {number} snackId
     * @param {boolean} isBookmarked
     */
    async updateBookmark(snackId, isBookmarked) {
        const response = await apiClient.patch(`/api/v1/snack/${snackId}/bookmark`, {
            is_bookmarked: isBookmarked,
        });
        await throwIfNotOk(response, "찜 상태 변경에 실패했습니다.");
        const body = await response.json();
        return body.data ?? body;
    },
};
