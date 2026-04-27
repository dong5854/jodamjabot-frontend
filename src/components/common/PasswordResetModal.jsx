"use client";

import React, { useState, useEffect } from "react";
import { X, Lock, Loader2, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { COMMON_CLASSES } from "@/components/common/FormControls";

/**
 * 비밀번호 초기화 모달 컴포넌트 (관리자용)
 */
export function PasswordResetModal({
  isOpen,
  onClose,
  onConfirm,
  username,
  isLoading = false,
}) {
  const [newPassword, setNewPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  // 모달이 열릴 때 상태 초기화
  useEffect(() => {
    if (isOpen) {
      setNewPassword("");
      setError("");
      setShowPassword(false);
    }
  }, [isOpen]);

  // ESC 키로 닫기
  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [isOpen, onClose]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (newPassword.length < 8 || newPassword.length > 72) {
      setError("비밀번호는 8~72자 사이여야 합니다.");
      return;
    }
    onConfirm(newPassword);
  };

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
        <form onSubmit={handleSubmit}>
          <div className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-10 h-10 rounded-full bg-indigo-50 flex items-center justify-center">
                <Lock className="w-5 h-5 text-indigo-500" />
              </div>
              <button 
                type="button"
                onClick={onClose}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <h3 className="text-lg font-bold text-gray-900 mb-1">
              비밀번호 초기화
            </h3>
            <p className="text-sm text-gray-500 mb-6">
              <span className="font-semibold text-gray-700">@{username}</span> 계정의 새 비밀번호를 입력해주세요.
            </p>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1.5 ml-1">
                  새 비밀번호
                </label>
                <div className="relative">
                  <Input
                    type={showPassword ? "text" : "password"}
                    value={newPassword}
                    onChange={(e) => {
                      setNewPassword(e.target.value);
                      if (error) setError("");
                    }}
                    placeholder="8~72자 입력"
                    autoComplete="new-password"
                    disabled={isLoading}
                    className={cn(COMMON_CLASSES.input, "pr-11")}
                    autoFocus
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {error && (
                  <p className="text-xs text-red-500 mt-1.5 ml-1 flex items-center gap-1">
                    <span>⚠️</span> {error}
                  </p>
                )}
              </div>
            </div>
          </div>
          
          <div className="bg-gray-50/50 px-6 py-4 flex flex-col sm:flex-row-reverse gap-2">
            <Button
              type="submit"
              disabled={isLoading || !newPassword}
              className="w-full sm:w-auto bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl"
            >
              {isLoading ? (
                <span className="flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  처리 중...
                </span>
              ) : (
                "초기화 완료"
              )}
            </Button>
            <Button
              variant="ghost"
              type="button"
              onClick={onClose}
              disabled={isLoading}
              className="w-full sm:w-auto text-gray-500 hover:bg-gray-100 font-medium rounded-xl"
            >
              취소
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
