"use client";

import React, { useEffect } from "react";
import { AlertTriangle, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/**
 * 공통 확인 모달 컴포넌트
 * @param {Object} props
 * @param {boolean} props.isOpen - 모달 오픈 여부
 * @param {Function} props.onClose - 닫기 핸들러
 * @param {Function} props.onConfirm - 확인(수행) 핸들러
 * @param {string} props.title - 모달 제목
 * @param {string} props.message - 상세 메시지
 * @param {string} [props.confirmText="확인"] - 확인 버튼 텍스트
 * @param {string} [props.cancelText="취소"] - 취소 버튼 텍스트
 * @param {boolean} [props.isLoading=false] - 처리 중 상태
 * @returns {JSX.Element | null}
 */
export function ConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = "확인",
  cancelText = "취소",
  isLoading = false,
}) {
  // ESC 키로 닫기
  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
      {/* 백드롭 */}
      <div 
        className="absolute inset-0 bg-gray-900/40 backdrop-blur-sm animate-in fade-in duration-200"
        onClick={onClose}
      />
      
      {/* 모달 카드 */}
      <div className="relative w-full max-w-sm bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden animate-in zoom-in-95 fade-in duration-200">
        <div className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="w-10 h-10 rounded-full bg-amber-50 flex items-center justify-center">
              <AlertTriangle className="w-5 h-5 text-amber-500" />
            </div>
            <button 
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          
          <h3 className="text-lg font-bold text-gray-900 mb-2">
            {title}
          </h3>
          <p className="text-sm text-gray-500 leading-relaxed">
            {message}
          </p>
        </div>
        
        <div className="bg-gray-50/50 px-6 py-4 flex flex-col sm:flex-row-reverse gap-2">
          <Button
            onClick={onConfirm}
            disabled={isLoading}
            className={cn(
              "w-full sm:w-auto bg-brand-green hover:bg-brand-green/90 text-white font-semibold rounded-xl",
              isLoading && "opacity-70"
            )}
          >
            {confirmText}
          </Button>
          <Button
            variant="ghost"
            onClick={onClose}
            disabled={isLoading}
            className="w-full sm:w-auto text-gray-500 hover:bg-gray-100 font-medium rounded-xl"
          >
            {cancelText}
          </Button>
        </div>
      </div>
    </div>
  );
}
