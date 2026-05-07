import { useState, useEffect, useCallback } from "react";
import { summaryService } from "../services/summaryService";

export function useSummary() {
  const [events, setEvents] = useState([]);
  const [isLoadingEvents, setIsLoadingEvents] = useState(false);
  const [eventsError, setEventsError] = useState(null);

  const [selectedEventId, setSelectedEventId] = useState(null);
  const [comments, setComments] = useState(null);
  const [isLoadingComments, setIsLoadingComments] = useState(false);
  const [commentsError, setCommentsError] = useState(null);

  // 컴포넌트가 처음 마운트될 때 완료된 행사 리스트 불러오기
  useEffect(() => {
    const fetchEvents = async () => {
      setIsLoadingEvents(true);
      try {
        const data = await summaryService.fetchCompletedEvents();
        setEvents(data);
        setEventsError(null);
      } catch (err) {
        setEventsError(err.message || "행사 목록을 불러오는 중 오류가 발생했습니다.");
      } finally {
        setIsLoadingEvents(false);
      }
    };
    
    fetchEvents();
  }, []);

  // 특정 이벤트 선택 시 코멘트 불러오기
  const handleSelectEvent = useCallback(async (eventId) => {
    setSelectedEventId(eventId);
    setComments(null);
    setCommentsError(null);
    setIsLoadingComments(true);

    try {
      const data = await summaryService.fetchEventSummary(eventId);
      setComments(data);
    } catch (err) {
      setCommentsError(err.message || "코멘트를 불러오는 중 오류가 발생했습니다.");
    } finally {
      setIsLoadingComments(false);
    }
  }, []);

  return {
    events,
    isLoadingEvents,
    eventsError,
    selectedEventId,
    comments,
    isLoadingComments,
    commentsError,
    handleSelectEvent
  };
}
