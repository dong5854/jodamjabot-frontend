/**
 * 게시판 관련 API 통신을 담당하는 서비스 레이어입니다.
 * 현재는 Mock 데이터를 반환하며, 추후 실제 백엔드 연동 시 fetch/axios 로직으로 교체할 수 있습니다.
 */

import { apiClient } from '@/lib/apiClient';
import { userService } from '@/services/api/userService';
import { MOCK_MODE } from '@/config/mockConfig';
import { MOCK_BOARD_DATA, MOCK_DELAY } from './mock/mockBoardData';

export const boardService = {
    /**
     * 게시글 목록을 가져옵니다.
     * 실제 백엔드의 투표 API와 연동하여 가져옵니다.
     */
    async getPosts() {
        if (MOCK_MODE) {
            await new Promise(resolve => setTimeout(resolve, MOCK_DELAY));
            return MOCK_BOARD_DATA.filter(post => post.isActive);
        }

        try {
            const res = await apiClient.get('/api/v1/votes/');
            if (!res.ok) {
                console.error("게시글 로드 실패:", await res.text());
                return [];
            }
            const json = await res.json();
            const votes = json.data || [];
            
            return votes.map(v => {
                const isCarDispatch = v.category === "car_dispatch";
                return {
                    id: v.id,
                    type: "vote",
                    title: v.title,
                    content: v.extra_data?.description || (isCarDispatch ? "차량배차 매칭을 시작할게요! 역할을 선택해주세요." : "투표를 진행해주세요."),
                    options: v.options.map(opt => ({
                        id: opt.id,
                        label: opt.title,
                        votes: opt.vote_count,
                        voterIds: opt.voter_ids || []
                    })),
                    author: v.creator_name || "시스템",
                    creatorId: v.creator_id,
                    category: v.category,
                    status: v.status,
                    createdAt: v.end_date, 
                    isActive: v.status !== "Expired" && v.status !== "Expire" && new Date(v.end_date) > new Date()
                };
            }).filter(post => post.isActive);
        } catch (e) {
            console.error("게시글 API 연동 오류:", e);
            return [];
        }
    },

    /**
     * 투표를 진행합니다.
     * @param {number} postId 게시글 ID (vote_id)
     * @param {number} optionId 선택한 옵션 ID
     */
    async submitVote(postId, optionId) {
        try {
            const user = await userService.fetchUserInfo();
            const res = await apiClient.post(`/api/v1/votes/${postId}/cast`, {
                voter_id: String(user.id),
                option_ids: [parseInt(optionId, 10)]
            });
            if (!res.ok) {
                console.error("투표 실패:", await res.text());
                return { success: false };
            }
            return { success: true };
        } catch (e) {
            console.error("투표 에러:", e);
            return { success: false };
        }
    },

    /**
     * 차량배차 설정을 진행합니다.
     */
    async setupCarDispatch(formData) {
        try {
            const user = await userService.fetchUserInfo();
            const res = await apiClient.post(`/api/v1/car-dispatch/setup`, {
                group_name: formData.group_name,
                creator_id: user.id,
                participant_ids: formData.participant_ids?.length > 0 ? formData.participant_ids : undefined
            });
            if (!res.ok) {
                const text = await res.text();
                return { success: false, error: text };
            }
            const json = await res.json();
            // setup도 BaseResponse 없이 응답하므로 json 직접 반환
            return { success: true, data: json };
        } catch (e) {
            console.error("배차 셋업 에러:", e);
            return { success: false, error: e.message };
        }
    },

    /**
     * 게시글을 삭제합니다. (어드민)
     * @param {number} postId 
     */
    async deletePost(postId) {
        // 백엔드에 게시글(투표) 삭제 API가 아직 없으므로 성공 처리
        return { success: true };
    },

    /**
     * 투표를 강제 종료합니다. (어드민 / 생성자)
     * @param {number} postId 
     */
    async closeVote(postId) {
        try {
            const res = await apiClient.patch(`/api/v1/votes/${postId}/close`);
            if (!res.ok) {
                console.error("투표 종료 실패:", await res.text());
                return { success: false };
            }
            return { success: true };
        } catch (e) {
            console.error("투표 종료 에러:", e);
            return { success: false };
        }
    },

    /**
     * 차량배차를 실행합니다.
     * @param {number} postId (vote_id)
     */
    async playCarDispatch(postId) {
        try {
            const res = await apiClient.post(`/api/v1/car-dispatch/play`, {
                vote_id: postId
            });
            if (!res.ok) {
                const text = await res.text();
                console.error("배차 실패:", text);
                return { success: false, error: text };
            }
            const json = await res.json();
            // 백엔드가 BaseResponse로 감싸지 않고 바로 CarDispatchResponse를 반환하므로 json을 직접 반환
            return { success: true, data: json };
        } catch (e) {
            console.error("배차 에러:", e);
            return { success: false, error: e.message };
        }
    }
};
