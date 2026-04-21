# UserContext 가이드

조담이(JODAMI) 서비스에서 로그인한 사용자의 정보를 전역(Global)으로 관리하고 어디서든 쉽게 꺼내어 쓸 수 있도록 설계된 컨텍스트(Context)입니다.

## 1. 아키텍처 개요 (Architecture Overview)

현재는 앱이 처음 켜질 때 자동으로 API를 찌르는 대신, **기본(Default) 유저 정보가 세팅된 상태**로 시작합니다. 향후 API나 다른 인증 로직을 통해 `login`이나 `setUser`를 호출하여 진짜 유저 정보로 갈아끼울 수 있도록 설계했습니다.

### 폴더 구조
- **Context**: `src/context/UserContext.jsx` (전역 상태 및 훅 제공)
- **API Service**: `src/services/api/userService.js` (추후 백엔드 연동을 위한 껍데기)

---

## 2. 초기 상태 (Default State)

앱 마운트 시 아래의 정보가 기본으로 채워져 있습니다. (추후 실제 연동 시 `null` 로 시작하도록 변경 가능)

**기본 데이터:**
- `userId`: "sjng"
- `userRole`: "admin"
- `userSection`: "GS"

---

## 3. 제공되는 전역 속성 및 함수

컴포넌트 내에서 `useUser()` 훅을 호출하면 아래의 객체들을 반환받습니다.

| 속성/함수명 | 타입 | 설명 |
| :--- | :--- | :--- |
| `user` | Object | 사용자 정보 전체 객체 (`{ userId, userRole, userSection }`) |
| `userId` | string / null | 현재 로그인된 사용자의 ID |
| `userRole` | string / null | 사용자의 권한 (예: `admin`, `user`) |
| `userSection` | string / null | 사용자의 소속 부서 (예: `GS`) |
| `isLoading` | boolean | API를 통해 사용자 정보를 불러오고 있는 중인지 여부 (현재는 사용 안함, `false` 고정) |
| `setUser(user)` | Function | 사용자 정보를 통째로 덮어씌우는 React 기본 상태 변경 함수 |
| `login(userInfo)` | Function | 재로그인, 초기 세팅 시 사용자 정보를 통째로 덮어씌울 때 사용하는 시맨틱 함수 |
| `updateUserInfo(newInfo)` | Function | 사용자 정보를 부분적으로만 업데이트할 때 사용하는 함수 |
| `logout()` | Function | 모든 사용자 정보를 `null`로 초기화하는 함수 |

---

## 4. 사용 예시 (Usage)

앱 내 어떤 `Client Component`에서든 `useUser` 훅을 통해 쉽게 정보를 가져올 수 있습니다.

```jsx
"use client";
import { useUser } from "@/context/UserContext";

export default function UserProfile() {
    // 1. 커스텀 훅을 통해 필요한 정보 꺼내기
    const { userId, userRole, userSection, isLoading, logout } = useUser();

    // 2. 로딩 중일 때 처리
    if (isLoading) {
        return <div>사용자 정보를 불러오는 중입니다...</div>;
    }

    // 3. 로딩이 끝난 후 권한/정보에 따른 렌더링
    return (
        <div className="p-4 border rounded-md shadow-sm">
            <h3>내 프로필</h3>
            <p>ID: {userId}</p>
            <p>소속: {userSection}</p>
            
            {/* 관리자일 때만 보이는 영역 */}
            {userRole === 'admin' && (
                <div className="bg-red-50 text-red-500 p-2 mt-2">
                    관리자 전용 메뉴입니다.
                </div>
            )}

            <button onClick={logout} className="mt-4 text-gray-500 underline">
                로그아웃
            </button>
        </div>
    );
}
```

## 5. Root Layout 주입
이 기능이 전역에서 동작할 수 있도록 `src/app/layout.js` 최상단에 `<UserProvider>`가 앱 전체를 감싸고 있습니다. 따라서 별도로 하위 컴포넌트들을 `<Provider>`로 감싸줄 필요가 없습니다.
