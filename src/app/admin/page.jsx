"use client";

import React, { useState, useEffect, useCallback } from "react";
import { userService } from "@/services/api/userService";
import { Shield, User, Loader2, AlertCircle, Check } from "lucide-react";
import { useUser } from "@/context/UserContext";
import { FormSelect } from "@/components/common/FormControls";
import { ConfirmModal } from "@/components/common/ConfirmModal";

const ROLE_LABELS = {
  USER: "사용자",
  CULTURE_MANAGER: "조직문화담당자",
  ADMIN: "관리자",
};

export default function AdminDashboard() {
  const { userId: currentUserId } = useUser();
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isUpdating, setIsUpdating] = useState(null);

  // 모달 상태
  const [confirmModal, setConfirmModal] = useState({
    isOpen: false,
    userId: null,
    userName: "",
    newRole: null,
  });

  const loadUsers = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await userService.fetchUsers();
      setUsers(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  // 권한 변경 모달 열기
  const handleRoleChangeRequest = (userId, userName, newRole) => {
    setConfirmModal({
      isOpen: true,
      userId,
      userName,
      newRole,
    });
  };

  // 실제 권한 변경 수행
  const confirmRoleChange = async () => {
    const { userId, newRole } = confirmModal;
    
    setConfirmModal(prev => ({ ...prev, isOpen: false }));
    setIsUpdating(userId);
    
    try {
      await userService.updateUserRole(userId, newRole);
      await loadUsers();
    } catch (err) {
      alert(err.message);
    } finally {
      setIsUpdating(null);
    }
  };

  const stats = [
    { name: "총 사용자 수", value: `${users.length}명` },
    { name: "관리자 수", value: `${users.filter(u => u.role === "ADMIN").length}명` },
    { name: "활성 투표", value: "3개" },
    { name: "미처리 알림", value: "5건" },
  ];

  return (
    <div className="space-y-6">
      <div className="md:flex md:items-center md:justify-between">
        <div className="flex-1 min-w-0">
          <h2 className="text-2xl font-bold leading-7 text-gray-900 sm:text-3xl sm:truncate">
            관리자 대시보드
          </h2>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((item) => (
          <div
            key={item.name}
            className="px-4 py-5 bg-white shadow rounded-lg overflow-hidden sm:p-6"
          >
            <dt className="text-sm font-medium text-gray-500 truncate">{item.name}</dt>
            <dd className="mt-1 text-3xl font-semibold text-gray-900">{item.value}</dd>
          </div>
        ))}
      </div>

      {/* 사용자 관리 섹션 */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-4 py-5 border-b border-gray-200 sm:px-6 flex justify-between items-center">
          <h3 className="text-lg font-medium leading-6 text-gray-900">사용자 권한 관리</h3>
          <button 
            onClick={loadUsers}
            className="text-sm text-indigo-600 hover:text-indigo-900 font-medium"
          >
            새로고침
          </button>
        </div>
        
        {error && (
          <div className="p-4 bg-red-50 border-b border-red-100 flex items-center text-red-700">
            <AlertCircle className="w-5 h-5 mr-2" />
            <span>{error}</span>
          </div>
        )}

        <div className="overflow-x-auto">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-12">
              <Loader2 className="w-8 h-8 text-indigo-500 animate-spin mb-2" />
              <p className="text-gray-500">사용자 목록을 불러오는 중...</p>
            </div>
          ) : (
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">사용자</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">그룹</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">권한 설정</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {users.map((user) => (
                  <tr key={user.id} className={user.username === currentUserId ? "bg-indigo-50/30" : ""}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-8 w-8 bg-gray-100 rounded-full flex items-center justify-center">
                          <User className="w-4 h-4 text-gray-500" />
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">
                            {user.username}
                            {user.username === currentUserId && (
                              <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-indigo-100 text-indigo-800">
                                본인
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-gray-500">ID: {user.id}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {user.group?.name || "-"}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex justify-end items-center gap-3">
                        <div className="w-52">
                          <FormSelect
                            disabled={user.username === currentUserId || isUpdating === user.id}
                            value={user.role}
                            onChange={(e) => handleRoleChangeRequest(user.id, user.username, e.target.value)}
                            options={[
                              { value: "USER", label: "사용자" },
                              { value: "CULTURE_MANAGER", label: "조직문화담당자" },
                              { value: "ADMIN", label: "관리자" },
                            ]}
                          />
                        </div>
                        <div className="w-5 flex justify-center">
                          {isUpdating === user.id && (
                            <Loader2 className="w-4 h-4 text-indigo-500 animate-spin" />
                          )}
                        </div>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      <div className="bg-white shadow rounded-lg p-6">
        <div className="flex items-center space-x-2 text-amber-600 mb-4">
          <AlertCircle className="w-5 h-5" />
          <h3 className="text-lg font-medium leading-6 text-gray-900">시스템 공지</h3>
        </div>
        <p className="text-sm text-gray-600">
          비밀번호 초기화 기능은 현재 백엔드에서 준비 중입니다. 급한 계정 복구가 필요한 경우 DB 관리자에게 문의해 주세요.
        </p>
      </div>

      {/* 권한 변경 확인 모달 */}
      <ConfirmModal
        isOpen={confirmModal.isOpen}
        onClose={() => setConfirmModal(prev => ({ ...prev, isOpen: false }))}
        onConfirm={confirmRoleChange}
        title="권한 변경 확인"
        message={`'${confirmModal.userName}' 사용자의 권한을 '${ROLE_LABELS[confirmModal.newRole]}' 권한으로 변경하시겠습니까?`}
        confirmText="변경하기"
        cancelText="취소"
      />
    </div>
  );
}
