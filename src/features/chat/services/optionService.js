import { apiClient } from "@/lib/apiClient";
import { userService } from "@/services/api/userService";

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

export const optionService = {
    /**
     * 옵션형 폼의 데이터를 백엔드 API로 전송(POST)하고 맞춤형 추천 결과를 받아옵니다.
     * 실제 백엔드가 붙으면 fetch 주석을 해제하고 연동하면 됩니다.
     * 
     * @param {string} theme - 'restaurant', 'snack', 'random' 등 선택된 테마
     * @param {Object} formData - 폼에서 입력받은 데이터 객체
     * @param {string} formData.peopleCount - 참석 인원
     * @param {string} formData.budget - 예산
     * @param {string} formData.additionalRequest - 추가 요청사항
     * @returns {Promise<string>} 봇의 추천 결과 텍스트
     */
    async submitOptionForm(theme, formData) {
        /* 
        // TODO: 실제 API 연동 시 아래 코드를 사용하세요.
        const response = await fetch('/api/v1/recommendations', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ theme, ...formData })
        });
        if (!response.ok) throw new Error('API 요청 실패');
        const data = await response.json();
        return data.result;
        */

        // API 껍데기 (Mock 시뮬레이션)
        await delay(1500); // 1.5초 동안 통신하는 척 로딩 대기

        // 테스트용 터미널 로그 출력
        console.log(`[API POST 전송됨] 테마: ${theme}`, formData);

        // 제비뽑기는 실제 백엔드 API 연동
        if (theme === 'lucky_draw') {
            try {
                const response = await apiClient.post('/api/v1/lucky-draw/play', {
                    group_name: formData.group_name,
                    winner_count: parseInt(formData.winner_count, 10)
                });
                
                if (!response.ok) {
                    const errorJson = await response.json().catch(() => ({}));
                    return `제비뽑기에 실패했습니다. ${errorJson.message || '다시 시도해 주세요.'}`;
                }
                
                const data = await response.json();
                const result = data.data || data; // 백엔드가 BaseResponse로 감쌌을 경우를 대비
                
                return `🎉 제비뽑기 결과가 나왔습니다!\n\n당첨자: ${result.winners.join(', ')}\n탈락자: ${result.losers.join(', ')}\n\n당첨된 분들 축하드립니다!`;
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

                // 3. 백엔드 setup API 호출
                const response = await apiClient.post('/api/v1/ladder-game/setup', {
                    group_name: formData.group_name,
                    creator_id: user.id,
                    prizes: finalPrizes,
                    participant_ids: formData.participant_ids
                });

                if (!response.ok) {
                    const errorJson = await response.json().catch(() => ({}));
                    return `사다리타기 세팅에 실패했습니다. (사유: ${errorJson.message || '인원수가 일치하지 않거나 오류가 발생했습니다.'})`;
                }

                const resultBody = await response.json();
                const setupData = resultBody.data || resultBody;
                
                return `✅ **${user.group.name}** 그룹원 전용 사다리타기 방이 개설되었습니다!\n${setupData.message}\n(사다리 투표 ID: ${setupData.vote_id})\n이제 동료들이 투표 시스템에서 번호를 고르면 전체 결과를 매칭할 수 있습니다.`;
                
            } catch (error) {
                console.error("ladder-game setup error:", error);
                return "네트워크 오류가 발생하여 사다리타기 방을 만들 수 없습니다.";
            }
        }

        // 테마별 Mock 응답
        switch(theme) {
            case 'restaurant':
                return `요청하신 인원(${formData.peopleCount || '미정'})과 예산(${formData.budget || '미정'})에 맞춰 회식 장소 3곳을 찾아보았습니다!\n\n1. 강남 흑돼지 (예산 적합, 단체석 완비)\n2. 조용한 이자카야 텐 (요청하신 분위기에 딱 맞음)\n3. 이탈리안 레스토랑 베르디 (와인 콜키지 무료)\n\n어느 곳이 가장 마음에 드시나요?`;
            
            case 'snack':
                return `탕비실 간식 리스트를 예산(${formData.budget || '미정'}) 내에서 구성해 보았습니다.\n\n- 제로칼로리 젤리 3박스\n- 고단백 에너지바 2박스\n- 견과류 믹스 대용량\n\n이렇게 주문하시면 인원(${formData.peopleCount || '미정'})이 드시기에 딱 맞을 것 같습니다. 바로 결제 링크를 생성해 드릴까요?`;
                
            default:
                return `전송해 주신 데이터(인원: ${formData.peopleCount}, 예산: ${formData.budget})를 성공적으로 분석했습니다.\n요청사항("${formData.additionalRequest}")도 모두 반영했습니다. 추가로 궁금한 점이 있으신가요?`;
        }
    }
};
