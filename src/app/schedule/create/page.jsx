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
  Check
} from "lucide-react";
import { cn } from "@/lib/utils";
import { FormSelect, FormMultiSelect, FormInput } from "@/components/common/FormControls";
import { scheduleApiService } from "@/features/chat/services/scheduleApiService";
import { Button } from "@/components/ui/button";
import { useEvent } from "@/context/EventContext";
import { useUser } from "@/context/UserContext";
import { AlertCircle, Terminal } from "lucide-react";

export default function ScheduleCreatePage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [candidates, setCandidates] = useState([]);
  const [error, setError] = useState(null);
  const [eventLink, setEventLink] = useState(null);

  // Form State
  const [formData, setFormData] = useState({
    target_year: new Date().getFullYear(),
    target_month: new Date().getMonth() + 1,
    preferred_weekdays: ["수요일", "목요일"], // 기본값
    meal_types: ["저녁"],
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

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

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
        
        // 전역 컨텍스트 업데이트
        updateEvent(initRes);

        // [Stage 2] 새로 발급받은 ID를 사용하여 후보 날짜 추출
        const response = await scheduleApiService.extractCandidates({
          target_year: Number(formData.target_year),
          target_month: Number(formData.target_month),
          preferred_weekdays: formData.preferred_weekdays,
          meal_types: formData.meal_types
        }, newEventId);
        
        if (response.status === "success" || response.data) {
          // 워크플로우 상태 업데이트 (DATE_SUGGESTING 등)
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

  const yearOptions = [
    { value: 2024, label: "2024년" },
    { value: 2025, label: "2025년" },
    { value: 2026, label: "2026년" },
  ];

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
    { value: "토요일", label: "토" },
    { value: "일요일", label: "일" },
  ];

  const mealOptions = [
    { value: "점심", label: "점심 ☀️" },
    { value: "저녁", label: "저녁 🌙" },
  ];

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
          
          {/* Debug Monitor (Stage 1 Requirement) */}
          <div className="mb-6 p-4 bg-gray-900/5 border border-gray-900/10 rounded-2xl overflow-hidden relative group">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest flex items-center gap-1.5">
                <Terminal className="w-3 h-3" />
                Workflow Debug Monitor
              </span>
              <span className={cn("px-1.5 py-0.5 rounded text-[9px] font-bold transition-colors duration-500", stageInfo.color)}>
                {stageInfo.label}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-x-4 gap-y-2">
              <div className="space-y-0.5">
                <p className="text-[9px] text-gray-400 font-bold uppercase">Event ID</p>
                <p className="text-xs font-mono text-gray-700">{eventData.id || "-"}</p>
              </div>
              <div className="space-y-0.5">
                <p className="text-[9px] text-gray-400 font-bold uppercase">Thread ID</p>
                <p className="text-xs font-mono text-gray-700 truncate">{eventData.thread_id || "-"}</p>
              </div>
              <div className="space-y-0.5">
                <p className="text-[9px] text-gray-400 font-bold uppercase">Status</p>
                <p className="text-xs font-bold text-brand-green">{eventData.status_code || "PENDING"}</p>
              </div>
              <div className="space-y-0.5">
                <p className="text-[9px] text-gray-400 font-bold uppercase">Next Node</p>
                <p className="text-xs font-bold text-orange-500">{eventData.next_node || "stage2_extract_candidates"}</p>
              </div>
            </div>
            {/* Animated Glow */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-brand-green/5 rounded-full blur-2xl group-hover:bg-brand-green/10 transition-colors" />
          </div>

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

              <div className="grid grid-cols-2 gap-4">
                <FormSelect 
                  label="연도"
                  name="target_year"
                  value={formData.target_year}
                  onChange={handleChange}
                  options={yearOptions}
                />
                <FormSelect 
                  label="월"
                  name="target_month"
                  value={formData.target_month}
                  onChange={handleChange}
                  options={monthOptions}
                />
              </div>

              <FormMultiSelect 
                label="선호 요일"
                name="preferred_weekdays"
                value={formData.preferred_weekdays}
                onChange={handleChange}
                options={weekdayOptions}
                placeholder="요일을 선택하세요"
              />

              <FormMultiSelect 
                label="식사 타입"
                name="meal_types"
                value={formData.meal_types}
                onChange={handleChange}
                options={mealOptions}
                placeholder="식사 타입을 선택하세요"
              />

              <button
                onClick={handleNextStep}
                disabled={isLoading || formData.preferred_weekdays.length === 0 || formData.meal_types.length === 0}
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
              <div>
                <h1 className="text-2xl font-bold text-gray-900 mb-2 flex items-center gap-2">
                  <Sparkles className="w-6 h-6 text-brand-yellow" />
                  추천 후보 일정
                </h1>
                <p className="text-gray-500 text-sm">
                  {formData.target_month}월 중 공휴일을 제외하고 추출된 일정입니다.
                </p>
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
                      <div className="px-3 py-1 bg-white border border-gray-100 rounded-lg text-xs font-medium text-gray-600">
                        선택됨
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
                  onClick={handleNextStep}
                  disabled={candidates.length === 0}
                  className="flex-[2] py-6 rounded-2xl bg-brand-green hover:bg-brand-green/90 text-white font-bold"
                >
                  다음 단계
                </Button>
              </div>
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
