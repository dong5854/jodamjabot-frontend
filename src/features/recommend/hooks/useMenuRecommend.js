import { useState, useEffect } from "react";
import { recommendService } from "../services/recommendService";
import { useUser } from "@/context/UserContext";

export function useMenuRecommend(initialEventId = null) {
  const { userId } = useUser();
  const [step, setStep] = useState(1);
  const [events, setEvents] = useState([]);
  const [selectedEventId, setSelectedEventId] = useState(initialEventId ? initialEventId.toString() : "");
  
  // 2단계 정보 상태
  const [date, setDate] = useState("");
  const [mealType, setMealType] = useState("저녁");
  
  // 3단계 결과 상태
  const [weatherInfo, setWeatherInfo] = useState(null);
  const [recommendations, setRecommendations] = useState(null);
  
  // 4단계: 최종 선택 메뉴
  const [selectedMenu, setSelectedMenu] = useState("");

  // 로딩 및 에러 상태
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  // 이벤트 목록 초기 로딩
  useEffect(() => {
    const fetchEvents = async () => {
      if (!userId) return;
      try {
        const res = await recommendService.getEvents(userId);
        if (res?.data && Array.isArray(res.data)) {
          let eventList = res.data;
          
          // 전달받은 initialEventId가 있으면 해당 이벤트만 필터링
          if (initialEventId) {
            eventList = eventList.filter(e => e.id.toString() === initialEventId.toString());
          }

          const sortedEvents = [...eventList].sort((a, b) => {
            const dateA = new Date(a.final_date || a.event_date || a.date || "9999-12-31");
            const dateB = new Date(b.final_date || b.event_date || b.date || "9999-12-31");
            return dateA - dateB;
          });
          setEvents(sortedEvents);

          // initialEventId가 제공되어 필터링된 이벤트가 있다면 1단계를 건너뛰고 2단계로 자동 진행
          if (initialEventId && sortedEvents.length > 0) {
            const autoSelectEvent = sortedEvents[0];
            setDate(autoSelectEvent.final_date || autoSelectEvent.event_date || autoSelectEvent.date || "");
            
            const apiMealType = autoSelectEvent.meal_type;
            let mappedMealType = "저녁";
            if (apiMealType === "LUNCH" || apiMealType === "점심") {
              mappedMealType = "점심";
            } else if (apiMealType === "DINNER" || apiMealType === "저녁") {
              mappedMealType = "저녁";
            }
            setMealType(mappedMealType);
            setStep(2);
          }

        } else {
          // Fallback (API 연동 전 테스트용 더미 데이터)
          const dummyEvents = [{ id: 1, name: "부서 월간 회식", event_date: "2026-05-15", meal_type: "저녁" }];
          setEvents(dummyEvents);
          if (initialEventId) setStep(2);
        }
      } catch (err) {
        console.error("이벤트 목록 로드 실패", err);
        const dummyEvents = [{ id: 1, name: "부서 월간 회식", event_date: "2026-05-15", meal_type: "저녁" }];
        setEvents(dummyEvents);
        if (initialEventId) setStep(2);
      }
    };
    fetchEvents();
  }, [userId, initialEventId]);

  // 1단계 -> 2단계
  const handleSelectEvent = () => {
    if (!selectedEventId) {
      setError("이벤트를 선택해주세요.");
      return;
    }
    const event = events.find((e) => e.id.toString() === selectedEventId.toString());
    if (event) {
      setDate(event.final_date || event.event_date || event.date || "");
      
      const apiMealType = event.meal_type;
      let mappedMealType = "저녁";
      if (apiMealType === "LUNCH" || apiMealType === "점심") {
        mappedMealType = "점심";
      } else if (apiMealType === "DINNER" || apiMealType === "저녁") {
        mappedMealType = "저녁";
      }
      setMealType(mappedMealType);
    }
    setError("");
    setStep(2);
  };

  // 2단계 -> 3단계 (순차적 API 호출)
  const handleConfirmInfo = async () => {
    if (!date || !mealType) {
      setError("날짜와 식사 타입을 모두 입력해주세요.");
      return;
    }
    setError("");
    setStep(3);
    setIsLoading(true);

    try {
      // API 1: 날씨 조회
      const weatherRes = await recommendService.getWeather(date, selectedEventId);
      console.log("getWeather 응답 결과:", weatherRes);
      const condition = weatherRes?.data?.weather_description || weatherRes?.data?.weather_desc || weatherRes?.data?.condition || "맑음";
      setWeatherInfo(condition);

      // API 2: 메뉴 추천
      let apiMealType = mealType;
      if (mealType === "점심") apiMealType = "LUNCH";
      else if (mealType === "저녁") apiMealType = "DINNER";

      const recommendRes = await recommendService.getRecommendation(selectedEventId, {
         weather: condition,
         meal_type: apiMealType
      });
      setRecommendations(recommendRes?.data);
    } catch (err) {
      setError(err.message || "추천 정보를 불러오는 중 오류가 발생했습니다.");
      setStep(2); // 실패 시 다시 2단계로 롤백
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectMenu = async () => {
    if (!selectedMenu.trim()) {
      alert("메뉴를 입력해주세요.");
      return;
    }
    
    setIsLoading(true);
    try {
      await recommendService.selectMenu(selectedEventId, selectedMenu.trim());
      alert(`"${selectedMenu.trim()}"(으)로 메뉴가 확정되었습니다!`);
      window.location.reload();
    } catch (err) {
      alert("메뉴 확정 중 오류가 발생했습니다: " + err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return {
    step,
    events,
    selectedEventId, setSelectedEventId,
    date, setDate,
    mealType, setMealType,
    weatherInfo, recommendations,
    selectedMenu, setSelectedMenu,
    isLoading, error,
    handleSelectEvent, handleConfirmInfo, handleSelectMenu
  };
}
