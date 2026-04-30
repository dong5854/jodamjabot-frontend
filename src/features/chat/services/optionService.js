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
    }
};
