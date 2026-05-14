import { useState, useCallback } from "react";
import { noticeSelectionService } from "../services/noticeSelectionService";

/**
 * AI 공지 선택 화면의 상태와 비즈니스 로직을 격리하여 관리하는 Custom Hook
 */
export function useSelectNotice() {
    const [notice, setNotice] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [isSelecting, setIsSelecting] = useState(false);
    const [error, setError] = useState(null);

    /**
     * 특정 행사의 AI 공지 목록을 불러옵니다.
     * 존재하지 않을 경우 자동으로 생성을 시도합니다.
     */
    const loadNotice = useCallback(async (eventId) => {
        setIsLoading(true);
        setError(null);
        try {
            // 1. 기존에 생성된 공지가 있는지 확인
            let data = await noticeSelectionService.getExistingSummary(eventId);
            
            // 2. 데이터가 없거나, 객체는 있으나 코멘트 내용이 모두 비어있는 경우 새로 생성
            // (백엔드 응답이 null이거나, 모든 코멘트 필드가 빈 문자열인 경우 방어 코드)
            const isDataEmpty = !data || (
                !data.polite_comment && 
                !data.cheerful_comment && 
                !data.funny_comment &&
                !data.polite_content &&
                !data.cheerful_content &&
                !data.funny_content
            );

            if (isDataEmpty) {
                data = await noticeSelectionService.generateSummary(eventId);
            }
            
            setNotice(data);
        } catch (err) {
            console.error("공지 로드 실패:", err);
            setError(err.message || "공지 데이터를 가져오거나 생성하는 데 실패했습니다.");
        } finally {
            setIsLoading(false);
        }
    }, []);

    /**
     * 특정 공지 스타일을 최종 선택합니다. (PATCH)
     */
    const selectNotice = useCallback(async (eventId, selectedType) => {
        setIsSelecting(true);
        setError(null);
        try {
            // Ensure uppercase format ('POLITE', 'CHEERFUL', 'FUNNY') matches backend and DB constraints
            const upperType = selectedType.toUpperCase();
            const updatedNotice = await noticeSelectionService.selectNoticeType(eventId, upperType);
            setNotice(updatedNotice);
            return updatedNotice;
        } catch (err) {
            console.error("공지 선택 실패:", err);
            setError(err.message || "공지 선택 업데이트에 실패했습니다.");
            throw err;
        } finally {
            setIsSelecting(false);
        }
    }, []);

    return {
        notice,
        isLoading,
        isSelecting,
        error,
        loadNotice,
        selectNotice
    };
}
