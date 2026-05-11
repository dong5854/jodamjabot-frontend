# View-Form Separation Pattern

게시판 컴포넌트의 복잡도를 관리하고 확장성을 높이기 위해 도입된 **View(라우터) - Form(UI/로직)** 분리 패턴 가이드입니다.

## 🎯 도입 배경
기존에는 `BoardView`에서 모든 종류의 투표 및 태스크를 하나의 거대한 컴포넌트에서 처리하여 코드 가독성이 떨어지고 유지보수가 어려웠습니다. 이를 해결하기 위해 역할을 다음과 같이 분리했습니다.
1. **View (라우터)**: 데이터의 `type`, `category`, `status`를 판별하여 어떤 UI를 보여줄지 결정하는 제어문 역할만 수행합니다.
2. **Form (단일 컴포넌트)**: 특정 비즈니스 로직(예: 일정 투표, 식당 검색)과 UI 렌더링에만 집중합니다.

## 📂 파일 구조
```text
src/features/board/components/
├── BoardView.jsx             // 메인 컨트롤러 (type 판별)
├── VoteView.jsx              // 투표 라우터 (category 판별)
├── TaskView.jsx              // 태스크 라우터 (status 판별)
└── forms/                    // 개별 비즈니스 로직 컴포넌트
    ├── ScheduleVoteForm.jsx  // 일정 투표
    ├── RestaurantVoteForm.jsx// 식당 투표
    ├── GeneralVoteForm.jsx   // 일반 투표
    ├── CarDispatchVoteForm.jsx// 배차 투표
    ├── MenuRecTaskForm.jsx   // 메뉴 추천 단계
    ├── RestSearchTaskForm.jsx// 맛집 검색 단계
    └── NoticeSentTaskForm.jsx// 공지 발송 단계
```

## 🚀 동작 흐름
1. **`BoardView`**: `post.type`에 따라 `VoteView` 또는 `TaskView`로 분기합니다.
2. **`VoteView`**: `post.category` 값(`"schedule"`, `"restaurant"` 등)을 확인하여 해당하는 `xxxVoteForm`을 렌더링합니다.
3. **`TaskView`**: `post.status` 값(`"MENU_REC"`, `"REST_SEARCH"` 등)을 확인하여 현재 단계에 맞는 `xxxTaskForm`을 호출합니다.

## 🛠️ 확장 가이드
새로운 카테고리의 투표나 프로세스 단계를 추가하려면 다음 단계를 따르세요.

1. **신규 폼 생성**: `forms/` 폴더에 새로운 `xxxForm.jsx`를 생성합니다. 기존 폼의 디자인 시스템(Card, Gradient FAB 등)을 복사하여 일관성을 유지합니다.
2. **라우터 등록**: 
   - 투표라면 `VoteView.jsx`의 `switch-case`문에 추가합니다.
   - 태스크라면 `TaskView.jsx`의 `switch-case`문에 추가합니다.
3. **데이터 매핑**: 백엔드에서 내려주는 `category` 또는 `status` 문자열과 매칭되는지 확인합니다.

## ✅ 디자인 원칙
- **일관된 래퍼**: 모든 개별 폼은 `BoardView`가 제공하는 그라데이션 테두리 래퍼 내부에서 렌더링되므로, 폼 내부에서는 별도의 외곽 테두리나 큰 그림자를 쓰지 않습니다.
- **상태 관리**: 각 폼은 내부 상태(로딩, 입력값 등)를 독립적으로 관리하며, 필요한 경우에만 공통 서비스(`boardService`)를 호출합니다.
