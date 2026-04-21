"use client";

import React, { createContext, useContext, useState } from 'react';
import { userService } from '@/services/api/userService';

// Context 생성
const UserContext = createContext(undefined);

/**
 * 전역 사용자 상태 제공자 (Provider)
 * app/layout.js 최상단에 감싸서 사용합니다.
 */
export function UserProvider({ children }) {
    // 자동으로 API를 가져오지 않고, 일단 디폴트로 유저 정보가 있는 상태로 둡니다.
    const [user, setUser] = useState({
        userId: 'sjng',
        userRole: 'admin',
        userSection: 'GSCM',
    });
    
    // 나중에 API를 사용할 때를 대비해 상태만 남겨둠
    const [isLoading, setIsLoading] = useState(false);

    // 전체 사용자 정보 덮어쓰기 (다시 로그인 시킬 때 등)
    const login = (userInfo) => {
        setUser(userInfo);
    };

    // 부분 업데이트 함수
    const updateUserInfo = (newInfo) => {
        setUser(prev => ({ ...prev, ...newInfo }));
    };

    // 로그아웃 (초기화)
    const logout = () => {
        setUser({
            userId: null,
            userRole: null,
            userSection: null,
        });
    };

    const value = {
        user,
        userId: user.userId,
        userRole: user.userRole,
        userSection: user.userSection,
        isLoading,
        setUser, // 나중을 위해 원본 setter도 노출
        login,
        updateUserInfo,
        logout,
    };

    return (
        <UserContext.Provider value={value}>
            {children}
        </UserContext.Provider>
    );
}

/**
 * 전역 사용자 정보에 접근하는 커스텀 훅
 * @returns {{
 *   user: {userId: string, userRole: string, userSection: string},
 *   userId: string,
 *   userRole: string,
 *   userSection: string,
 *   updateUserInfo: Function,
 *   logout: Function
 * }}
 */
export function useUser() {
    const context = useContext(UserContext);
    if (context === undefined) {
        throw new Error('useUser must be used within a UserProvider');
    }
    return context;
}
