import { useState, useCallback } from "react";
import { optionService } from "../services/optionService";

/**
 * OptionView의 폼 상태 및 API 제출 로직을 관리하는 커스텀 훅
 * @param {string} theme - 현재 테마 ('restaurant', 'snack', 'random' 등)
 * @param {Object} currentThemeConfig - THEME_REGISTRY에서 가져온 현재 테마의 메타데이터
 * @returns {Object} 폼 상태 및 핸들러
 */
export function useOptionForm(theme, currentThemeConfig) {
    const { greeting, getSummary } = currentThemeConfig;

    // 대화 리스트 상태
    const [messages, setMessages] = useState([
        { role: "assistant", content: greeting }
    ]);
    const [isLoading, setIsLoading] = useState(false);

    // 폼 입력값 상태 관리 (모든 폼의 필드를 포괄적으로 담음)
    const [formData, setFormData] = useState({});

    const handleChange = useCallback((e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    }, []);

    // 사다리꼴 탭(버튼) 클릭 시 API POST 요청
    const handleSubmit = useCallback(async () => {
        if (isLoading) return;

        // 1. 각 테마에 정의된 요약 로직을 사용해 사용자 제출 내역을 화면에 표시
        const userSummary = `[조건 입력 완료]\n${getSummary(formData)}`;
        setMessages(prev => [...prev, { role: "user", content: userSummary }]);
        setIsLoading(true);

        try {
            // 2. 작성해둔 optionService(API 껍데기)로 데이터 전송 및 응답 대기
            const response = await optionService.submitOptionForm(theme, formData);

            // 3. 봇의 응답 결과 말풍선 추가
            setMessages(prev => [...prev, { role: "assistant", content: response }]);
        } catch (error) {
            setMessages(prev => [...prev, { role: "assistant", content: "앗, 폼 정보를 전송하다가 오류가 발생했습니다. 다시 시도해 주세요!" }]);
        } finally {
            setIsLoading(false);
            // 전송 후 폼 초기화 (선택사항)
            setFormData({ peopleCount: "", budget: "", additionalRequest: "" });
        }
    }, [isLoading, theme, formData, getSummary]);

    return {
        messages,
        isLoading,
        formData,
        handleChange,
        handleSubmit
    };
}
