/**
 * 게시판 관련 API 통신을 담당하는 서비스 레이어입니다.
 * 현재는 Mock 데이터를 반환하며, 추후 실제 백엔드 연동 시 fetch/axios 로직으로 교체할 수 있습니다.
 */

import { MOCK_DELAY, MOCK_BOARD_DATA } from './mock/mockBoardData';

export const boardService = {
    /**
     * 게시글 목록을 가져옵니다.
     */
    async getPosts() {
        return new Promise((resolve) => {
            setTimeout(() => {
                // TODO: 실제 API 호출 로직으로 교체
                // const res = await apiClient.get('/api/v1/board/posts');
                // return res.json();
                resolve([...MOCK_BOARD_DATA]);
            }, MOCK_DELAY);
        });
    },

    /**
     * 투표를 진행합니다.
     * @param {number} postId 게시글 ID
     * @param {number} optionId 선택한 옵션 ID
     */
    async submitVote(postId, optionId) {
        return new Promise((resolve) => {
            setTimeout(() => {
                // TODO: POST /api/v1/board/posts/{postId}/vote
                resolve({ success: true });
            }, 300);
        });
    },

    /**
     * 게시글을 삭제합니다. (어드민)
     * @param {number} postId 
     */
    async deletePost(postId) {
        return new Promise((resolve) => {
            setTimeout(() => {
                // TODO: DELETE /api/v1/board/posts/{postId}
                resolve({ success: true });
            }, 300);
        });
    },

    /**
     * 투표를 강제 종료합니다. (어드민)
     * @param {number} postId 
     */
    async closeVote(postId) {
        return new Promise((resolve) => {
            setTimeout(() => {
                // TODO: PATCH /api/v1/board/posts/{postId}/close
                resolve({ success: true });
            }, 300);
        });
    }
};
