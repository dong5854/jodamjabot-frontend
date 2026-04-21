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

        // 테마별 Mock 응답
        switch(theme) {
            case 'restaurant':
                return `요청하신 인원(${formData.peopleCount || '미정'})과 예산(${formData.budget || '미정'})에 맞춰 회식 장소 3곳을 찾아보았습니다!\n\n1. 강남 흑돼지 (예산 적합, 단체석 완비)\n2. 조용한 이자카야 텐 (요청하신 분위기에 딱 맞음)\n3. 이탈리안 레스토랑 베르디 (와인 콜키지 무료)\n\n어느 곳이 가장 마음에 드시나요?`;
            
            case 'snack':
                return `탕비실 간식 리스트를 예산(${formData.budget || '미정'}) 내에서 구성해 보았습니다.\n\n- 제로칼로리 젤리 3박스\n- 고단백 에너지바 2박스\n- 견과류 믹스 대용량\n\n이렇게 주문하시면 인원(${formData.peopleCount || '미정'})이 드시기에 딱 맞을 것 같습니다. 바로 결제 링크를 생성해 드릴까요?`;
                
            case 'random':
                return `전달해주신 인원(${formData.peopleCount || '미정'})과 요청사항을 바탕으로 공정한 사다리타기 세팅을 완료했습니다!\n\n당첨자: 김철수, 이영희\n축하합니다! 다시 추첨이 필요하시면 언제든 말씀해 주세요.`;
                
            default:
                return `전송해 주신 데이터(인원: ${formData.peopleCount}, 예산: ${formData.budget})를 성공적으로 분석했습니다.\n요청사항("${formData.additionalRequest}")도 모두 반영했습니다. 추가로 궁금한 점이 있으신가요?`;
        }
    }
};
