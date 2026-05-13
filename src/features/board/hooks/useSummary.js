import { useState, useEffect, useCallback } from "react";
import { summaryService } from "../services/summaryService";

/**
 * 대시보드에서 완료된 이벤트와 AI 공지 생성을 관리하는 커스텀 훅
 */
export function useSummary() {
    const [events, setEvents] = useState([]);
    const [isLoadingEvents, setIsLoadingEvents] = useState(false);
    const [eventsError, setEventsError] = useState(null);

    const [generatingEventId, setGeneratingEventId] = useState(null);
    const [commentsCache, setCommentsCache] = useState({});
    const [generateError, setGenerateError] = useState(null);

    const [selectedEventId, setSelectedEventId] = useState(null);
    const [comments, setComments] = useState(null);
    const [isLoadingComments, setIsLoadingComments] = useState(false);
    const [commentsError, setCommentsError] = useState(null);

    const handleSelectEvent = useCallback(async (eventId) => {
        setSelectedEventId(eventId);
        setIsLoadingComments(true);
        setCommentsError(null);
        try {
            // First check if there is an existing notice
            let data = await summaryService.checkEventSummary(eventId);
            if (!data) {
                // If not exist, generate it
                data = await summaryService.getEventSummary(eventId);
            }
            setComments(data);
            setCommentsCache((prev) => ({
                ...prev,
                [eventId]: data
            }));
        } catch (error) {
            setCommentsError(error.message);
        } finally {
            setIsLoadingComments(false);
        }
    }, []);

    const fetchCompletedEvents = useCallback(async () => {
        setIsLoadingEvents(true);
        setEventsError(null);
        try {
            const data = await summaryService.getCompletedEvents();
            setEvents(data);
        } catch (error) {
            setEventsError(error.message);
        } finally {
            setIsLoadingEvents(false);
        }
    }, []);

    const generateSummary = useCallback(async (eventId) => {
        setGeneratingEventId(eventId);
        setGenerateError(null);
        try {
            const data = await summaryService.getEventSummary(eventId);
            setCommentsCache((prev) => ({
                ...prev,
                [eventId]: data
            }));
            if (eventId === selectedEventId) {
                setComments(data);
            }
            return data;
        } catch (error) {
            setGenerateError(error.message);
            throw error;
        } finally {
            setGeneratingEventId(null);
        }
    }, [selectedEventId]);

    return {
        events,
        isLoadingEvents,
        eventsError,
        fetchCompletedEvents,

        generateSummary,
        generatingEventId,
        commentsCache,
        generateError,

        selectedEventId,
        comments,
        isLoadingComments,
        commentsError,
        handleSelectEvent
    };
}
