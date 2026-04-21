# 01. Architecture Guide

이 프로젝트는 현대적인 웹 표준과 확장성을 고려하여 **Next.js 14 App Router** 아키텍처를 채택하고 있습니다.

## 1. Core Framework Stack
- **Framework**: Next.js 14 (App Router)
- **Styling**: Tailwind CSS (Utility-first CSS)
- **UI Components**: shadcn/ui (Radix UI 기반의 커스터마이징 가능한 컴포넌트)
- **Language**: JavaScript (ES6+)

## 2. Directory Structure (디렉토리 구조)
프로젝트는 관심사의 분리(Separation of Concerns)를 위해 다음과 같은 구조로 조직되어 있습니다.

```
src/
├── app/                        # Next.js App Router
│   ├── layout.jsx
│   ├── page.jsx
│   └── api/                   # Route Handlers (서버 API)
│
├── components/                # 전역 UI (feature와 무관)
│   ├── ui/                    # shadcn/ui
│   └── common/                # Header, Footer 등
│
├── features/                  # 🔥 핵심 (기능 단위)
│   └── auth/                  # 사용자 인증 및 권한
│       ├── components/        # Auth 전용 UI
│       ├── hooks/             # Auth 로직
│       ├── services/          # Auth API 호출
│       ├── actions/           # Server Actions
│       ├── types/             # 타입
│       └── constants/
│   └── board/                 # 공지사항, 투표 등 대시보드 보드
│       ├── components/        # Board 전용 UI (게시물 카드 등)
│       ├── hooks/             # Board 로직
│       ├── services/          # Board API 호출
│       ├── actions/           # Server Actions
│       ├── types/             # 타입
│       └── constants/
│   └── chat/                  # 조직문화 어시스턴트 챗봇 (핵심 도메인)
│       ├── components/        # Chat 도메인 전용 UI 컴포넌트 (View, 공통 UI 부품 등 UI 순수성 유지)
│       │   └── forms/         # 테마별 동적 하위 폼 컴포넌트 분리
│       ├── hooks/             # UI 로직 및 상태 관리를 전담하는 커스텀 훅 모음
│       ├── services/          # 비즈니스 로직 및 외부 API 통신 전담 모듈 모음
│       ├── actions/           # Server Actions (서버 전용 로직)
│       ├── types/             # 도메인 모델 및 타입 정의
│       └── constants/         # 도메인 전용 상수 (테마 레지스트리 등)
├── lib/                       # 전역 유틸
│   ├── utils/
│   ├── constants/
│   └── config/
│
├── services/                  # 공통 API (optional)
│   └── api/
│       ├── client.js          # fetch wrapper
│       └── base.js
│
├── store/                     # 전역 상태 (optional)
│
└── hooks/                     # 공통 hooks
```

## 3. Component Hierarchy & UI Principles
- **Layouts (`src/app/layout.jsx`)**: 전역 상태, 공통 UI(Header, Footer), 전역 스타일을 관리하는 최상위 뼈대입니다.
- **Pages (`src/app/page.jsx`)**: 각 경로(Route)의 진입점이며, 비즈니스 로직과 컴포넌트 조합을 담당합니다.
- **Components (`src/components/`)**: 재사용 가능한 UI 부품들을 모아둡니다. 특히 `src/components/ui/` 에는 `shadcn/ui` 베이스 컴포넌트들이 위치합니다.

### 💡 UI Component Principles (shadcn/ui 중심)
- **커스텀 CSS 지양**: 새로운 UI를 만들 때 `globals.css`나 직접 작성하는 커스텀 클래스를 최소화합니다.
- **shadcn 컴포넌트 우선 활용**: 버튼, 인풋, 카드 등은 무조건 `src/components/ui/`에 설치된 shadcn 컴포넌트를 우선적으로 조립(Composition)하여 사용합니다.
- **스타일 덮어쓰기**: 불가피한 커스텀 스타일은 Tailwind 유틸리티 클래스와 `cn()`(clsx + tailwind-merge) 유틸리티를 활용하여 기존 shadcn 컴포넌트의 className을 확장하는 방식으로 덮어씁니다.

## 4. 의존성 주입 (Dependency Injection) 및 외부 라이브러리
React 및 Next.js 애플리케이션에서의 의존성 관리는 강한 결합(Tight Coupling)을 피하고 테스트 및 유지보수를 용이하게 하기 위해 다음 원칙을 따릅니다.

- **컴포넌트 의존성 (Component Dependencies)**: 
  - 하위 컴포넌트는 비즈니스 로직이나 데이터 페칭에 직접적으로 의존하지 않아야 합니다. 대신 상위 컴포넌트(Page 또는 Container)로부터 `props`를 통해 필요한 데이터와 콜백 함수를 전달받습니다.
  - 깊은 `props drilling`이 발생하는 경우, **React Context API (`src/context/`)**를 활용하여 전역적으로 의존성을 주입합니다.
- **외부 모듈 및 서비스 주입**: 
  - API 호출이나 외부 라이브러리 초기화 로직은 컴포넌트 내부에 직접 작성하지 않고 `src/services/` 또는 `src/lib/` 디렉토리에 별도의 모듈로 분리합니다.
  - 컴포넌트에서는 **Custom Hooks**(`src/hooks/`)를 사용하여 이러한 외부 서비스(의존성)를 호출하여 로직을 재사용 가능하게 만듭니다.
- **번들 최적화**: 
  - 새로운 서드파티 라이브러리를 도입할 때는 번들 크기와 필요성을 신중히 평가합니다.

