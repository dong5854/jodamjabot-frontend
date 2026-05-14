import { apiClient } from "@/lib/apiClient";
import { userService } from "@/services/api/userService";

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

export const optionService = {
    /**
     * 옵션형 폼의 데이터를 백엔드 API로 전송(POST)하고 맞춤형 추천 결과를 받아옵니다.
     * 
     * @param {string} theme - 'restaurant', 'snack', 'random' 등 선택된 테마
     * @param {Object} formData - 폼에서 입력받은 데이터 객체
     * @param {string} formData.peopleCount - 참석 인원
     * @param {string} formData.budget - 예산
     * @param {string} formData.additionalRequest - 추가 요청사항
     * @returns {Promise<string>} 봇의 추천 결과 텍스트
     */
    async submitOptionForm(theme, formData) {
        // 제비뽑기는 실제 백엔드 API 연동
        if (theme === 'lucky_draw') {
            try {
                const response = await apiClient.post('/api/v1/lucky-draw/play', {
                    group_names: formData.group_names,
                    winner_count: parseInt(formData.winner_count, 10)
                });
                
                if (!response.ok) {
                    const errorJson = await response.json().catch(() => ({}));
                    return `제비뽑기에 실패했습니다. ${errorJson.message || '다시 시도해 주세요.'}`;
                }
                
                const data = await response.json();
                const result = data.data || data; // 백엔드가 BaseResponse로 감쌌을 경우를 대비
                
                return `🎉 제비뽑기 결과가 나왔습니다!\n\n당첨자: ${result.winners.join(', ')}\n\n당첨된 분들 축하드립니다!`;
            } catch (error) {
                console.error("lucky draw error:", error);
                return "네트워크 오류가 발생하여 제비뽑기 결과를 가져올 수 없습니다.";
            }
        }

        // 사다리타기 방 생성 로직 모듈로 연동
        if (theme === 'random') {
            try {
                // 1. 현재 사용자 정보 로드 (명시적으로 로드하여 작성자 ID 획득)
                const user = await userService.fetchUserInfo();
                
                // 2. 사다리 상품 데이터 추출 (쉼표 파싱 후 공백제거)
                const rawPrizes = formData.prizes || "";
                const prizes = rawPrizes.split(',').map(p => p.trim()).filter(Boolean);
                
                if (!formData.group_name || !(formData.participant_ids?.length > 0)) {
                    return "대상 그룹과 참여자를 1명 이상 명확히 선택해 주세요.";
                }

                if (prizes.length === 0) {
                    return "당첨 항목을 하나 이상 입력해 주세요.";
                }
                
                if (prizes.length > formData.participant_ids.length) {
                    return `당첨 항목 수(${prizes.length}개)가 전체 참여자 수(${formData.participant_ids.length}명)보다 많습니다.`;
                }

                // 참여자 수와 맞추기 위해 부족한 만큼 '꽝' 자동 추가
                const finalPrizes = [...prizes];
                while (finalPrizes.length < formData.participant_ids.length) {
                    finalPrizes.push("꽝");
                }

                // 3. 백엔드 play API 호출
                const response = await apiClient.post('/api/v1/ladder-game/play', {
                    group_name: formData.group_name,
                    prizes: finalPrizes,
                    participant_ids: formData.participant_ids
                });

                if (!response.ok) {
                    const errorJson = await response.json().catch(() => ({}));
                    return `사다리타기 매칭에 실패했습니다. (사유: ${errorJson.detail || errorJson.message || '인원수가 일치하지 않거나 오류가 발생했습니다.'})`;
                }

                const resultBody = await response.json();
                const resultData = resultBody.data || resultBody;
                
                const formattedResults = resultData.results.map(r => `${r.participant}: ${r.result}`).join('\n');
                
                return `🎯 **${user.group.name}** 사다리타기 결과가 나왔습니다!\n\n${formattedResults}`;
                
            } catch (error) {
                console.error("ladder-game play error:", error);
                return "네트워크 오류가 발생하여 사다리타기 결과를 가져올 수 없습니다.";
            }
        }

        // 차량배차 연동 (투표 셋업)
        if (theme === 'car_dispatch') {
            try {
                // 1. 현재 사용자 정보 로드 (명시적으로 로드하여 작성자 ID 획득)
                const user = await userService.fetchUserInfo();
                if (!formData.event_id && !formData.group_name) {
                    return "대상 행사 또는 그룹을 선택해 주세요.";
                }
                
                const groupNameDisplay = formData.event_name || formData.group_name || user.group?.name || "알 수 없는 그룹";

                const response = await apiClient.post('/api/v1/car-dispatch/setup', {
                    group_name: formData.group_name,
                    event_id: formData.event_id ? parseInt(formData.event_id, 10) : undefined,
                    creator_id: user.id,
                    participant_ids: formData.participant_ids?.length > 0 ? formData.participant_ids : undefined
                });

                if (!response.ok) {
                    const errorJson = await response.json().catch(() => ({}));
                    return `차량배차 투표 생성에 실패했습니다. (사유: ${errorJson.detail || errorJson.message || '입력값을 다시 확인해 주세요.'})`;
                }

                const resultBody = await response.json();
                const setupData = resultBody.data || resultBody;
                
                return `🚗 **${groupNameDisplay}** 전용 차량배차 역할 투표가 개설되었습니다!\n${setupData.message}\n(차량배차 투표 ID: ${setupData.vote_id})\n이제 동료들이 투표 시스템에서 역할을 선택하면 배차 결과를 매칭할 수 있습니다.`;
            } catch (error) {
                console.error("car-dispatch setup error:", error);
                return "네트워크 오류가 발생하여 차량배차 투표를 생성할 수 없습니다.";
            }
        }

        // 그 외의 테마는 에이전트 호출 (기존 Mock 응답 대신 에이전트 활용)
        try {
            const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
            
            // 폼 데이터를 조담자봇 에이전트가 이해할 수 있는 자연어 프롬프트로 변환
            const query = `테마: ${theme}\n인원: ${formData.peopleCount || '미정'}\n예산: ${formData.budget || '미정'}\n추가요청: ${formData.additionalRequest || '없음'}\n\n위 조건에 맞춰서 적절한 추천이나 사다리 결과를 1~2문단 길이로 친절하게 안내해줘.`;
            
            const response = await fetch(`${apiUrl}/api/agent/invoke`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    input: { query }
                })
            });

            if (!response.ok) {
                throw new Error('서버 API 요청 실패');
            }

            const data = await response.json();
            return data?.output?.answer || "결과를 받아오지 못했습니다.";
        } catch (error) {
            console.error("Option API Error:", error);
            return "추천 결과를 생성하는 과정에서 오류가 발생했습니다.";
        }
    },
    
    /**
     * 현재 그룹의 활성화된 차량배차 투표가 있는지 조회합니다.
     */
    async getActiveCarDispatchVote() {
        try {
            const response = await apiClient.get('/api/v1/car-dispatch/active-vote');
            if (!response.ok) return null;
            const result = await response.json();
            return result.data || null;
        } catch (error) {
            console.error("fetch active car dispatch vote error:", error);
            return null;
        }
    }
};
