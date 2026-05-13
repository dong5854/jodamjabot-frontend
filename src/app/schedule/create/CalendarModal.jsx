"use client";

import React, { useState, useMemo } from "react";
import { X, ChevronLeft, ChevronRight, Calendar as CalendarIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

/**
 * @typedef {Object} CalendarModalProps
 * @property {boolean} isOpen - 모달 오픈 여부
 * @property {void} onClose - 닫기 핸들러
 * @property {(dates: string[]) => void} onConfirm - 선택 확정 핸들러 (YYYY-MM-DD 배열 전달)
 * @property {number} year - 초기 표시 연도
 * @property {number} month - 초기 표시 월
 */

/**
 * 후보 일정을 수동으로 추가하기 위한 멀티 선택 달력 모달 컴포넌트
 * @param {CalendarModalProps} props
 * @returns {JSX.Element | null}
 */
export function CalendarModal({ isOpen, onClose, onConfirm, year, month }) {
  const [currentDate, setCurrentDate] = useState(new Date(year, month - 1, 1));
  const [selectedDates, setSelectedDates] = useState(new Set());

  // 현재 달력의 연/월 정보
  const displayYear = currentDate.getFullYear();
  const displayMonth = currentDate.getMonth();

  // 달력 데이터 생성
  const days = useMemo(() => {
    const firstDay = new Date(displayYear, displayMonth, 1);
    const lastDay = new Date(displayYear, displayMonth + 1, 0);
    
    const startDay = firstDay.getDay(); // 0 (일) ~ 6 (토)
    const totalDays = lastDay.getDate();
    
    const result = [];
    
    // 이전 달 빈 칸
    for (let i = 0; i < startDay; i++) {
      result.push({ day: null, fullDate: null });
    }
    
    // 이번 달 날짜
    for (let i = 1; i <= totalDays; i++) {
      const dateStr = `${displayYear}-${String(displayMonth + 1).padStart(2, '0')}-${String(i).padStart(2, '0')}`;
      result.push({ day: i, fullDate: dateStr });
    }
    
    return result;
  }, [displayYear, displayMonth]);

  if (!isOpen) return null;

  /**
   * 날짜 선택/해제 토글
   * @param {string} dateStr
   */
  const toggleDate = (dateStr) => {
    const newSelected = new Set(selectedDates);
    if (newSelected.has(dateStr)) {
      newSelected.delete(dateStr);
    } else {
      newSelected.add(dateStr);
    }
    setSelectedDates(newSelected);
  };

  /**
   * 선택된 날짜들을 부모 컴포넌트로 전달
   */
  const handleConfirm = () => {
    onConfirm(Array.from(selectedDates));
    setSelectedDates(new Set());
    onClose();
  };

  /**
   * 다음 달로 이동
   */
  const nextMonth = () => setCurrentDate(new Date(displayYear, displayMonth + 1, 1));
  
  /**
   * 이전 달로 이동
   */
  const prevMonth = () => setCurrentDate(new Date(displayYear, displayMonth - 1, 1));

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 animate-in fade-in duration-300">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-gray-900/40 backdrop-blur-sm" 
        onClick={onClose}
      />
      
      {/* Modal Content */}
      <div className="relative w-full max-w-md bg-white rounded-[32px] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
        {/* Header */}
        <div className="p-6 border-b border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-brand-green/10 flex items-center justify-center text-brand-green">
              <CalendarIcon className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-gray-900">직접 일정 추가</h3>
              <p className="text-xs text-gray-500">원하는 날짜를 복수 선택할 수 있습니다.</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-400"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Calendar Navigation */}
        <div className="px-6 py-4 flex items-center justify-between bg-gray-50/50">
          <button onClick={prevMonth} className="p-2 hover:bg-white hover:shadow-sm rounded-lg transition-all">
            <ChevronLeft className="w-4 h-4 text-gray-600" />
          </button>
          <span className="font-bold text-gray-700">
            {displayYear}년 {displayMonth + 1}월
          </span>
          <button onClick={nextMonth} className="p-2 hover:bg-white hover:shadow-sm rounded-lg transition-all">
            <ChevronRight className="w-4 h-4 text-gray-600" />
          </button>
        </div>

        {/* Calendar Grid */}
        <div className="p-6">
          <div className="grid grid-cols-7 mb-4">
            {["일", "월", "화", "수", "목", "금", "토"].map((d, i) => (
              <div key={d} className={cn(
                "text-center text-xs font-bold mb-2",
                i === 0 ? "text-red-400" : i === 6 ? "text-blue-400" : "text-gray-400"
              )}>
                {d}
              </div>
            ))}
            {days.map((item, idx) => (
              <div key={idx} className="aspect-square p-1">
                {item.day && (
                  <button
                    onClick={() => toggleDate(item.fullDate)}
                    className={cn(
                      "w-full h-full rounded-xl text-sm font-medium transition-all flex items-center justify-center",
                      selectedDates.has(item.fullDate)
                        ? "bg-brand-green text-white shadow-lg shadow-brand-green/30 scale-105"
                        : "hover:bg-gray-100 text-gray-700"
                    )}
                  >
                    {item.day}
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 bg-gray-50 border-t border-gray-100 flex gap-3">
          <Button 
            variant="outline" 
            onClick={onClose}
            className="flex-1 rounded-2xl py-6 border-gray-200"
          >
            취소
          </Button>
          <Button 
            onClick={handleConfirm}
            disabled={selectedDates.size === 0}
            className="flex-[2] rounded-2xl py-6 bg-brand-green hover:bg-brand-green/90 text-white font-bold disabled:opacity-50"
          >
            {selectedDates.size > 0 ? `${selectedDates.size}개 날짜 추가` : "날짜를 선택해주세요"}
          </Button>
        </div>
      </div>
    </div>
  );
}
