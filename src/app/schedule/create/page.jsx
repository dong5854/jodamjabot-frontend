"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { 
  ChevronRight, 
  Calendar, 
  Clock, 
  CheckCircle2, 
  ArrowLeft,
  Loader2,
  Sparkles,
  Check,
  X,
  Plus
} from "lucide-react";
import { cn } from "@/lib/utils";
import { FormSelect, FormInput, FormButtonGroup } from "@/components/common/FormControls";
import { scheduleApiService } from "@/features/chat/services/scheduleApiService";
import { Button } from "@/components/ui/button";
import { useEvent } from "@/context/EventContext";
import { useUser } from "@/context/UserContext";
import { AlertCircle, Terminal } from "lucide-react";
import { WorkflowDebugMonitor } from "@/components/debug/WorkflowDebugMonitor";
import { CalendarModal } from "./CalendarModal";

/**
 * @typedef {Object} FormData
 * @property {number} target_year - 선택된 연도
 * @property {number} target_month - 선택된 월
 * @property {string[]} preferred_weekdays - 선택된 선호 요일 목록
 * @property {string[]} meal_types - 선택된 식사 타입 목록
 * @property {string} title - 투표 제목
 */

/**
 * 회식 일정 생성을 위한 정밀 설정 페이지 컴포넌트
 * @returns {JSX.Element}
 */
export default function ScheduleCreatePage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [candidates, setCandidates] = useState([]);
  const [error, setError] = useState(null);
  const [eventLink, setEventLink] = useState(null);
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);

  // Form State
  const now = new Date();
  const [formData, setFormData] = useState({
    target_year: now.getFullYear(),
    target_month: now.getMonth() + 1,
    preferred_weekdays: [],
    meal_types: [],
    title: "",
  });

  const { user } = useUser();
  const { eventData, updateEvent, resetEvent, STAGE_MAP } = useEvent();
  
  // 신규 진입 시 전역 상태 초기화 및 로컬 스토리지 정리
  useEffect(() => {
    resetEvent();
    localStorage.removeItem("current_event_id");
    localStorage.removeItem("last_event_id");
  }, [resetEvent]);
  
  const stageInfo = STAGE_MAP[eventData.status_code] || STAGE_MAP.PENDING;
  
  // Stage 1: 초기 타이틀 설정 (이전의 자동 initializeEvent 로직은 삭제됨)
  useEffect(() => {
    if (!formData.title) {
      setFormData(prev => ({
        ...prev,
        title: `${formData.target_month}월 회식 일정`
      }));
    }
  }, [formData.target_month]);

  /**
   * 폼 입력 값 변경 핸들러
   * @param {React.ChangeEvent<HTMLInputElement | HTMLSelectElement> | { target: { name: string, value: any } }} e - 이벤트 객체
   */
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  /**
   * 다음 단계로 진행하거나 API를 호출하는 핸들러
   */
  const handleNextStep = async () => {
    if (step === 1) {
      setIsLoading(true);
      setError(null);
      try {
        // [Stage 1] 버튼 클릭 시점에 비로소 행사 초기화 (지연 생성)
        const initRes = await scheduleApiService.initEvent({
          user_id: user.userId,
          target_month: formData.target_month,
          meal_type: formData.meal_types[0] || "저녁"
        });

        const newEventId = initRes.id || initRes.event_id;
        if (!newEventId) {
          throw new Error("행사 초기화에 실패했습니다. (ID 미발급)");
        }
        
        // 전역 컨텍스트 업데이트 (폴백 제거하여 실제 API 값 노출 유도)
        updateEvent(initRes);

        // [Stage 2] 새로 발급받은 ID를 사용하여 후보 날짜 추출
        const response = await scheduleApiService.extractCandidates({
          target_year: Number(formData.target_year),
          target_month: Number(formData.target_month),
          preferred_weekdays: formData.preferred_weekdays,
          meal_types: formData.meal_types
        }, newEventId);
        
        if (response.status === "success" || response.data) {
          // 워크플로우 상태 업데이트 (폴백 제거)
          updateEvent(response.data || response);

          // 백엔드에서 ["2026-05-13 저녁", ...] 형태의 문자열 리스트를 반환하므로 파싱 필요
          const rawCandidates = response.data?.candidates || [];
          const parsedCandidates = rawCandidates.map(c => {
            const [date, meal] = c.split(" ");
            return {
              date,
              weekday: meal,
              full: c
            };
          });
          setCandidates(parsedCandidates);
          setStep(2);
        } else {
          throw new Error(response.message || "후보 일정을 가져오는데 실패했습니다.");
        }
      } catch (err) {
        console.error("Network Error Details:", err);
        setError("API 호출에 실패했습니다. 백엔드 서버 상태를 확인해주세요.");
      } finally {
        setIsLoading(false);
      }
    } else if (step === 2) {
      // Stage 3a: 행사 확정 및 투표 자동 생성
      setIsLoading(true);
      setError(null);
      try {
        const response = await scheduleApiService.confirmEvent(eventData.id);
        
        if (response) {
          // 워크플로우 상태 업데이트 (DATE_SUGGESTING 유지, 임의로 DATE_VOTING 변경 금지)
          // 백엔드 상태가 아직 분리 진행 중이거나 응답값 오류를 방지하기 위해 강제 교정할 수 있으나, 
          // 안전하게 응답값을 쓰되 혹시 DATE_VOTING이 오더라도 투표 생성 전이므로 DATE_SUGGESTING으로 보정합니다.
          const currentStatus = response.status_code === "DATE_VOTING" ? "DATE_SUGGESTING" : (response.status_code || eventData.status_code);
          updateEvent({ ...response, status_code: currentStatus });
          if (response.event_link) {
            setEventLink(response.event_link);
          }
          setStep(3);
        }
      } catch (err) {
        console.error("Event Confirmation Failed:", err);
        setError("행사 확정 처리 중 오류가 발생했습니다.");
      } finally {
        setIsLoading(false);
      }
    }
  };

  /**
   * Step 2 진입 시 행사 상세 정보를 조회하여 명칭을 동기화합니다.
   */
  useEffect(() => {
    if (step === 2 && eventData.id) {
      const syncEventDetail = async () => {
        try {
          const detail = await scheduleApiService.getEvent(eventData.id);
          if (detail) {
            updateEvent(detail);
          }
        } catch (err) {
          console.error("Failed to sync event detail:", err);
        }
      };
      syncEventDetail();
    }
  }, [step, eventData.id, updateEvent]);

  /**
   * AI가 생성한 행사 명칭이 확정되면 투표 제목(formData.title)을 특정 포맷으로 자동 설정합니다.
   * 포맷: [일정투표] {행사명}
   * 사용자가 직접 제목을 수정하지 않았거나 기본값인 경우에만 업데이트합니다.
   */
  useEffect(() => {
    const defaultBaseTitle = `${formData.target_month}월 회식 일정`;
    if (eventData.event_name) {
      const formattedTitle = `[일정투표] ${eventData.event_name}`;
      
      // 현재 제목이 비어있거나, 기존의 기본 타이틀 형식이거나, 접두어 없이 명칭만 있는 경우 업데이트
      if (
        !formData.title || 
        formData.title === defaultBaseTitle || 
        formData.title === eventData.event_name
      ) {
        setFormData(prev => ({
          ...prev,
          title: formattedTitle
        }));
      }
    }
  }, [eventData.event_name, formData.target_month, formData.title]);

  /**
   * 투표를 최종 생성하는 핸들러
   */
  const handleCreateVote = async () => {
    setIsLoading(true);
    setError(null);
    try {
      // VoteCreateFromScheduleRequest 규격에 맞게 페이로드 구성
      const response = await scheduleApiService.createScheduleVote({
        title: formData.title,
        candidate_dates: candidates.map(c => c.full || c.date),
        meal_type: formData.meal_types[0] || "저녁",
        vote_type: "SCHEDULE",
        event_id: eventData.id,
        creator_id: user.userId
      });

      if (response && response.id) {
        // [FIX] 투표 생성이 실제로 성공(200 OK)한 시점에만 Status를 DATE_VOTING으로 업데이트
        updateEvent({ ...eventData, status_code: "DATE_VOTING" });
        // 생성된 투표의 상세 페이지로 즉시 이동
        router.push(`/board/vote/${response.id}`);
      }
    } catch (err) {
      console.error("Network Error Details:", err);
      setError("투표 생성 API 호출에 실패했습니다.");
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * 후보 일정 리스트에서 특정 일정을 제외합니다.
   * @param {number} index - 제외할 일정의 인덱스
   */
  const handleExcludeCandidate = (index) => {
    setCandidates(prev => prev.filter((_, i) => i !== index));
  };

  /**
   * 캘린더에서 선택한 날짜들을 후보 목록에 추가합니다.
   * @param {string[]} selectedDates - 선택된 날짜 배열 (YYYY-MM-DD)
   */
  const handleAddDates = (selectedDates) => {
    const mealType = formData.meal_types[0] || "저녁";
    
    const newCandidates = selectedDates.map(date => {
      const full = `${date} ${mealType}`;
      
      // 요일 계산
      const dayNames = ["일", "월", "화", "수", "목", "금", "토"];
      const d = new Date(date);
      const dayName = dayNames[d.getDay()];
      
      return {
        date,
        weekday: `${dayName}요일 / ${mealType}`, 
        full: full
      };
    });

    setCandidates(prev => {
      // 중복 제거
      const existingDates = prev.map(c => c.date);
      const uniqueNew = newCandidates.filter(c => !existingDates.includes(c.date));
      return [...prev, ...uniqueNew].sort((a, b) => a.date.localeCompare(b.date));
    });
  };

  const currentYear = new Date().getFullYear();
  const yearOptions = Array.from({ length: 10 }, (_, i) => ({
    value: currentYear + i,
    label: `${currentYear + i}년`
  }));

  const monthOptions = Array.from({ length: 12 }, (_, i) => ({
    value: i + 1,
    label: `${i + 1}월`
  }));

  const weekdayOptions = [
    { value: "월요일", label: "월" },
    { value: "화요일", label: "화" },
    { value: "수요일", label: "수" },
    { value: "목요일", label: "목" },
    { value: "금요일", label: "금" },
  ];

  const mealOptions = [
    { value: "점심", label: "점심 ☀️" },
    { value: "저녁", label: "저녁 🌙" },
  ];

  const isFormValid = formData.target_year && formData.target_month && formData.preferred_weekdays.length > 0 && formData.meal_types.length > 0;

  return (
    <div className="min-h-screen bg-[#F8FAFC] py-12 px-4 sm:px-6">
      <div className="max-w-xl mx-auto">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <button 
            onClick={() => step > 1 ? setStep(step - 1) : router.back()}
            className="p-2 hover:bg-white rounded-full transition-colors text-gray-500"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex gap-2">
            {[1, 2, 3].map((s) => (
              <div 
                key={s} 
                className={cn(
                  "w-2 h-2 rounded-full transition-all duration-300",
                  step === s ? "w-6 bg-brand-green" : "bg-gray-200"
                )}
              />
            ))}
          </div>
          <div className="w-9" /> {/* Spacer */}
        </div>

        {/* Card Container */}
        <div className="bg-white/80 backdrop-blur-xl border border-white/40 shadow-[0_20px_50px_-20px_rgba(0,0,0,0.1)] rounded-[32px] p-8 md:p-10 relative overflow-hidden animate-in fade-in zoom-in-95 duration-500">
          
          {/* Background Decoration */}
          <div className="absolute -top-24 -right-24 w-48 h-48 bg-brand-green/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-brand-yellow/10 rounded-full blur-3xl pointer-events-none" />
          
          {/* Workflow Debug Monitor */}
          <WorkflowDebugMonitor 
            eventId={eventData.id}
            threadId={eventData.thread_id}
            status={eventData.status_code}
            nextNode={eventData.next_node}
          />

          {step === 1 && (
            <div className="space-y-8 animate-in slide-in-from-right-4 duration-500">
              <div>
                <h1 className="text-2xl font-bold text-gray-900 mb-2 flex items-center gap-2">
                  <Calendar className="w-6 h-6 text-brand-green" />
                  회식 일정 정밀 설정
                </h1>
                <p className="text-gray-500 text-sm">
                  연도, 월, 선호 요일을 선택하여 최적의 후보 날짜를 추출합니다.
                </p>
              </div>

              <div className="space-y-6">
                <FormSelect 
                  label="연도"
                  name="target_year"
                  value={formData.target_year}
                  onChange={handleChange}
                  options={yearOptions}
                />
                
                <FormButtonGroup 
                  label="월"
                  name="target_month"
                  value={formData.target_month}
                  onChange={handleChange}
                  options={monthOptions}
                  gridCols="grid-cols-4 md:grid-cols-6"
                />

                <FormButtonGroup 
                  label="선호 요일"
                  name="preferred_weekdays"
                  value={formData.preferred_weekdays}
                  onChange={handleChange}
                  options={weekdayOptions}
                  isMulti={true}
                />

                <FormButtonGroup 
                  label="식사 타입"
                  name="meal_types"
                  value={formData.meal_types}
                  onChange={handleChange}
                  options={mealOptions}
                  isMulti={true}
                />
              </div>

              <button
                onClick={handleNextStep}
                disabled={isLoading || !isFormValid}
                className="w-full py-4 bg-gray-900 hover:bg-black text-white rounded-2xl font-bold transition-all shadow-lg hover:shadow-gray-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 mt-4 group"
              >
                {isLoading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <>
                    추천 날짜 확인
                    <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </button>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-8 animate-in slide-in-from-right-4 duration-500">
              <div className="flex flex-col gap-2">
                <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                  <Sparkles className="w-6 h-6 text-brand-yellow" />
                  추천 후보 일정
                </h1>
                <div>
                  <p className="text-gray-500 text-sm">
                    {formData.target_month}월 중 공휴일을 제외하고 추출된 일정입니다.
                  </p>
                  <div className="mt-2 p-3 bg-brand-yellow/5 border border-brand-yellow/10 rounded-xl">
                    <p className="text-xs font-bold text-brand-yellow/80 uppercase tracking-tight mb-1">현재 행사 명칭</p>
                    <p className="text-sm font-semibold text-gray-700 truncate" title={eventData.event_name || "이벤트 정보를 불러오는 중..."}>
                      {eventData.event_name || "이벤트 정보를 불러오는 중..."}
                    </p>
                  </div>
                </div>
              </div>

              {error && (
                <div className="p-4 bg-red-50 border border-red-100 rounded-xl text-red-600 text-sm">
                  {error}
                </div>
              )}

              <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2 chat-scrollbar">
                {candidates.length > 0 ? (
                  candidates.map((item, idx) => (
                    <div 
                      key={idx}
                      className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl border border-gray-100 hover:border-brand-green/30 transition-colors group"
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center shadow-sm text-brand-green group-hover:bg-brand-green group-hover:text-white transition-colors">
                          <Clock className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="font-bold text-gray-800">{item.date}</p>
                          <p className="text-xs text-gray-500">{item.weekday}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="px-3 py-1 bg-white border border-gray-100 rounded-lg text-xs font-medium text-gray-600">
                          선택됨
                        </div>
                        <button
                          onClick={() => handleExcludeCandidate(idx)}
                          className="p-1.5 bg-gray-100 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all duration-200 group/btn"
                          title="일정 제외"
                        >
                          <X className="w-4 h-4 group-hover/btn:scale-110 transition-transform" />
                        </button>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-10 text-gray-400 italic">
                    추천된 후보 일정이 없습니다.
                  </div>
                )}
              </div>

              <div className="flex gap-3 mt-6">
                <Button 
                  variant="outline" 
                  onClick={() => setStep(1)}
                  className="flex-1 py-6 rounded-2xl border-gray-200"
                >
                  다시 설정
                </Button>
                <Button 
                  variant="outline"
                  onClick={() => setIsCalendarOpen(true)}
                  className="flex-1 py-6 rounded-2xl border-brand-green/30 text-brand-green hover:bg-brand-green/5 flex items-center justify-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  일정 추가
                </Button>
                <Button 
                  onClick={handleNextStep}
                  disabled={candidates.length === 0}
                  className="flex-[2] py-6 rounded-2xl bg-brand-green hover:bg-brand-green/90 text-white font-bold"
                >
                  다음 단계
                </Button>
              </div>

              <CalendarModal 
                isOpen={isCalendarOpen}
                onClose={() => setIsCalendarOpen(false)}
                onConfirm={handleAddDates}
                year={formData.target_year}
                month={formData.target_month}
              />
            </div>
          )}

          {step === 3 && (
            <div className="space-y-8 animate-in slide-in-from-right-4 duration-500">
              <div>
                <h1 className="text-2xl font-bold text-gray-900 mb-2 flex items-center gap-2">
                  <CheckCircle2 className="w-6 h-6 text-brand-green" />
                  투표 제목 확인
                </h1>
                <p className="text-gray-500 text-sm">
                  투표의 제목을 확인하고 최종적으로 투표를 생성해 주세요.
                </p>
              </div>

              <div className="space-y-6">
                <FormInput 
                  label="투표 제목"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  placeholder="예: 5월 정기 회식"
                />

                <div className="p-6 bg-brand-green/5 rounded-[24px] border border-brand-green/10">
                  <h4 className="text-xs font-bold text-brand-green uppercase tracking-wider mb-4">선택된 정보 요약</h4>
                  <ul className="space-y-3">
                    <li className="flex items-center gap-3 text-sm text-gray-700">
                      <div className="w-1.5 h-1.5 rounded-full bg-brand-green" />
                      <span>{formData.target_year}년 {formData.target_month}월</span>
                    </li>
                    <li className="flex items-center gap-3 text-sm text-gray-700">
                      <div className="w-1.5 h-1.5 rounded-full bg-brand-green" />
                      <span>{formData.meal_types.join(", ")}</span>
                    </li>
                    <li className="flex items-center gap-3 text-sm text-gray-700">
                      <div className="w-1.5 h-1.5 rounded-full bg-brand-green" />
                      <span>후보 일정 {candidates.length}개</span>
                    </li>
                  </ul>
                </div>

                {eventLink && (
                  <div className="p-4 bg-blue-50 border border-blue-100 rounded-xl">
                    <p className="text-xs font-bold text-blue-700 uppercase mb-1">Generated Vote Link</p>
                    <a 
                      href={eventLink} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-sm text-blue-600 font-mono break-all hover:underline"
                    >
                      {eventLink}
                    </a>
                  </div>
                )}
              </div>

              <button
                onClick={handleCreateVote}
                disabled={isLoading || !formData.title}
                className="w-full py-4 bg-brand-green hover:bg-brand-green/90 text-white rounded-2xl font-black text-lg transition-all shadow-xl shadow-brand-green/20 flex items-center justify-center gap-2 mt-4"
              >
                {isLoading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <>
                    투표 생성하기
                    <Check className="w-5 h-5" />
                  </>
                )}
              </button>
            </div>
          )}
        </div>

        {/* Footer Info */}
        <p className="mt-8 text-center text-xs text-gray-400">
          이 기능은 조담자봇의 정밀 설정 모드입니다. <br/>
          백엔드 API 규격을 준수하여 구현되었습니다.
        </p>
      </div>
    </div>
  );
}
