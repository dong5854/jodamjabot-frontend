# 02. Coding Standards Guide

당신은 시니어 프론트엔드 엔지니어입니다. 다음의 기술 스택과 규칙을 준수하여 프론트엔드 애플리케이션을 구축해야 합니다.

## 0. Tech Stack (기술 스택)
- **Next.js** (App Router 방식)
- **React**
- **JavaScript 전용** (JSDoc 타입 반드시 추가)
- **shadcn/ui** 컴포넌트
- **Tailwind CSS**
- **Lucide React** (아이콘)

## 1. Naming Conventions (명명 규칙)
- **Components**: PascalCase (예: `Header.jsx`, `ChatInput.jsx`)
- **Functions/Variables**: camelCase (예: `agentButtons`, `toggleTheme`)
- **Folders**: kebab-case (예: `ui-components`, `.agents/rules`)
- **Extensions**: JSX 문법을 포함하는 파일은 반드시 `.jsx` 확장자를 사용합니다.

## 2. Coding Conventions
- **Next.js App Router 구조**를 엄격히 사용합니다.
- 가능한 모든 곳에 **shadcn/ui 컴포넌트**를 활용합니다.
- 마크업의 중복을 피하고 **재사용 가능한 컴포넌트**를 우선적으로 작성합니다.
- 코드는 깔끔하고, 유지보수 가능하며, 확장성 있게 작성합니다.
- 페이지 컴포넌트, UI 컴포넌트, 훅(Hooks), 유틸리티 로직을 명확히 분리합니다.
-  데스크탑 및 모바일 환경을 위한 **반응형 디자인**을 적용합니다.
-  백엔드 API가 제공되지 않는 경우, **현실적인 더미 데이터(Realistic dummy data)**를 사용합니다.
-  API 연동이 필요한 경우, API 호출 로직을 별도의 **서비스 레이어(Service layer)**로 추상화합니다.
- 로딩(Loading), 빈 화면(Empty), 에러(Error) 상태를 깔끔하게 처리합니다.
-  시맨틱하고 접근성(Accessibility)이 뛰어난 마크업을 사용합니다.

## 3. JavaScript Style
- **ES6+ Standards**
  - `const`, `let`을 사용하며, 화살표 함수(Arrow Functions)와 구조 분해 할당(Destructuring)을 적극 활용합니다.
- **Component Definitions**
  - 함수형 컴포넌트(Functional Components) 사용을 권장하며, `export function ComponentName() {}` 또는 `export default function ComponentName() {}` 형태를 취합니다.

## 4. Tailwind CSS Usage
- **Utility-first**: 인라인 클래스 사용을 기본으로 하며, 복잡한 그라데이션이나 공통 스타일은 `tailwind.config.cjs`에 정의하여 사용합니다.
- **`cn()` Utility**: 클래스 병합과 조건부 스타일링을 위해 `src/lib/utils.js`의 `cn` 함수를 적극 활용합니다.

## 5. UI Library (shadcn/ui)
- shadcn/ui 컴포넌트는 `src/components/ui/`에 위치시키며, 직접적인 스타일 수정보다는 `className` 전달을 통해 외부에서 커스터마이징하는 것을 선호합니다.

## 6. Fetch API Preference
- 외부 네트워킹은 라이브러리(Axios 등) 대신 **Native Fetch API**를 기본으로 사용합니다. 이는 불필요한 의존성을 줄이고 최신 브라우저의 강력한 기능을 활용하기 위함입니다.

## 7. Architecture Pattern (UI - Hook - Service)
- **UI 컴포넌트의 순수성**: UI(페이지 및 컴포넌트)는 오직 화면 렌더링에만 집중합니다. 데이터를 컴포넌트 내부에 직접 하드코딩하지 않습니다.
- **API 직접 호출 금지**: UI 컴포넌트에서 직접 `fetch`나 외부 API를 호출하는 것을 엄격히 금지합니다.
- **서비스 레이어 (Service)**: 모든 API 통신 로직은 도메인별 Service 파일(예: `src/features/chat/services/chatService.js`)로 추상화하여 분리합니다. 백엔드 API가 미완성인 경우, 이 레이어에 Mock API를 구성합니다.
- **커스텀 훅 (Custom Hooks)**: UI와 Service를 연결하기 위해 커스텀 훅(예: `useChat.js`)을 반드시 거치도록 설계합니다. 훅 내부에서 상태(`data`, `isLoading` 등)와 로직을 관리하며, UI 컴포넌트에는 결과값만 주입(Inject)하는 방식을 따릅니다.

## 8. State Management
- 전역 상태는 Zustand 또는 React Context를 사용합니다.
- agent 관련 상태는 `.agents/memory`에서 관리합니다.
- UI 상태는 컴포넌트 내부에서 관리합니다.




