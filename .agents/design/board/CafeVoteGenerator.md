# CafeVoteGenerator Design & Architecture

## 역할 (Role)
조직문화 담당자(또는 관리자)가 매장 이름만 입력하면 LLM이 메뉴를 자동 생성하고, 그 메뉴를 그대로 투표 옵션으로 사용하는 카페 메뉴 투표를 1분 안에 만들어 낼 수 있도록 돕는 통합 위젯입니다.

## 사용 백엔드 API
- `POST /api/v1/cafes/auto-generate` — 매장 이름 입력 → LLM 기반 메뉴 자동 생성된 카페 등록.
- `POST /api/v1/cafes/{cafe_id}/menus` — 미리보기 단계에서 신규 메뉴 항목 추가.
- `DELETE /api/v1/cafes/{cafe_id}/menus/{menu_id}` — 미리보기 단계에서 자동 생성된(또는 추가된) 메뉴 항목 삭제.
- `POST /api/v1/cafes/{cafe_id}/vote` — 등록된 카페의 메뉴를 옵션으로 사용해 투표 생성.

## UI 단계 (3-Step Wizard)
1. **input**: 매장 이름 입력 카드만 노출.
2. **preview**: 생성된 카페 메뉴(좌측, 2열 그리드) + 투표 설정 폼(우측). 카테고리 필터로 옵션 구성을 즉시 미리볼 수 있고, 각 메뉴 카드의 우상단 휴지통 아이콘으로 즉시 삭제, 그리드 하단의 "메뉴 추가" 점선 버튼으로 새 메뉴를 인라인 폼에서 추가할 수 있음.
3. **done**: 성공 카드 + 투표 상세(`/vote/{id}`)로 이동하는 CTA. "새로 만들기"로 1단계 복귀.

상단 `Hero`는 단계와 무관하게 제목과 안내 문구를 보여주며, 데스크톱에서는 우측 끝에 단계 표시(Stepper)를 노출합니다.

## 디자인 원칙 적용
- **공용 컴포넌트 우선**: 모든 입력은 `src/components/common/FormControls.jsx`의 `FormInput`/`FormSelect`/`FormRadioGroup` 사용. 종료일시만 datetime-local input이 필요하여 동일한 디자인 토큰(`COMMON_CLASSES.input` 스타일)을 인라인으로 맞춤.
- **고정 높이 지양**: 모든 폼 요소와 메뉴 카드는 `h-auto` + 패딩 기반(`py-3`).
- **브랜드 컬러 일관성**: 액션 버튼/포커스 보더/카테고리 배지에 `bg-brand-green` 계열, Hero 아이콘 박스는 `bg-gradient-to-br from-brand-green via-[#10B981] to-brand-yellow`.
- **반응형**: 메뉴 그리드는 `grid-cols-1 sm:grid-cols-2`. 미리보기/설정 컬럼은 `lg` 미만에서 1열로 적층, `lg` 이상에서 3:2 비율로 분할.
- **상태 처리**: 로딩(스켈레톤 4개 카드 + 버튼 스피너), 빈 화면(EmptyMenu), 에러(상단 alert role 박스) 모두 명시적으로 분리.

## 데이터 플로우
- **UI** (`CafeVoteGenerator.jsx`)
  - 페이지 로컬 상태는 폼 입력값(`title`/`end_date`/플래그/카테고리)만 보유.
  - 비즈니스 상태(현재 단계, 카페/투표 결과, 로딩/에러)는 모두 훅에서 주입.
- **Hook** (`useGenerateCafeVote.js`)
  - `step`, `cafe`, `vote`, `isGeneratingCafe`, `isCreatingVote`, `error`를 관리.
  - `generateCafe(name)` → 입력 → preview, `createVote(settings)` → preview → done.
  - `creator_id`는 MOCK_MODE에서는 `1`로 고정, 실 환경에서는 `userService.fetchUserInfo()`의 `id` 사용 (기존 `optionService` 패턴과 동일).
- **Service** (`cafeService.js`)
  - 두 API 모두 `apiClient` 경유. `MOCK_MODE`가 켜져 있으면 mock fixture를 반환.
- **Mock** (`services/mock/mockCafeData.js`)
  - 매장 이름에 "메가" / "스타벅스"가 포함되면 매칭되는 메뉴 템플릿을, 그 외에는 기본 템플릿을 사용.
  - 백엔드 `CafeResponse`/`VoteResponse` 스키마와 1:1 호환되는 형태.

## 권한 가드
- 페이지(`/board/cafe/generate`)에서 `CULTURE_MANAGER` 또는 `ADMIN`만 통과. 그 외 역할은 안내 alert 후 `/chat`으로 리다이렉트.
- 백엔드 `auto-generate` 엔드포인트는 `get_current_user`만 요구하므로 프론트의 가드는 UX 차원의 제어이며, 실제 권한 분기는 백엔드 응답을 기준으로 처리합니다.

## 진입 동선 (Entry Point)
- 챗봇(`/chat`)의 추천 프롬프트 `#카페 메뉴 투표받아줘` 또는 자유 입력 키워드(예: "카페 메뉴 투표 만들어줘")로 진입합니다.
- 클릭 시 `/chat?mode=option&theme=cafe_vote` 로 이동하며, `OptionView` 의 embed 모드(`THEME_REGISTRY.cafe_vote.embed=true`) 가 `CafeVoteEmbed` 컴포넌트를 폼 영역에 마운트합니다.
- `CafeVoteEmbed` 는 내부적으로 `useGenerateCafeVote` 훅과 `CafeVoteGenerator` 의 헬퍼 컴포넌트(`CafeInputCard`/`PreviewSection`/`SuccessCard`) 를 그대로 재사용해 3-step 위저드를 채팅창 안에서 노출합니다.
- 단계 전이(input→preview, preview→done) 시점에 `onMessage("assistant", ...)` 콜백으로 채팅 메시지를 추가해 흐름을 시각적으로 안내합니다.
- 권한 가드(`CULTURE_MANAGER` / `ADMIN`)는 `CafeVoteEmbed` 자체가 수행합니다. 권한이 없으면 안내 메시지만 노출되고 폼은 비활성.
- 별도 페이지(`/board/cafe/generate`) 와 `BoardCreateActions` 진입 버튼은 제거되었습니다 (단일 진입점 원칙).

## 참여자 제한 (Participant Whitelist)
- 백엔드 `Vote` 모델에는 참여자 화이트리스트 필드가 없습니다 (`creator_id`, `is_anonymous`, `allow_add_option`, `allow_multiple_choice`, `category` 만 존재). 따라서 이 기능은 현재 **MOCK_MODE 전용 메타데이터** 로 동작합니다.
- 투표 생성 시 선택한 사용자 ID 배열은 mock vote 객체의 `participant_ids` 로 sessionStorage 에 저장됩니다.
- 사용자 멀티셀렉트 위에 그룹 칩이 노출되어, 그룹 단위로 멤버를 일괄 추가/해제할 수 있습니다 (그룹 정보는 `eligibleUsers[].group` 으로부터 자동 그룹화).
- `/vote/[id]` 진입 시 `voteData.participant_ids` 가 비어있지 않고 현재 로그인 사용자가 그 안에 없다면, 투표 제출 버튼이 비활성화되고 잠금 안내 카드가 노출됩니다.
- `voteService.submitVote` 의 MOCK_MODE 분기에서도 동일 검증을 수행해 UI 우회를 막습니다.
- 실 환경 연동은 백엔드 `Vote` 모델에 `participant_ids` 또는 별도 `vote_participants` 테이블이 추가된 뒤 가능하며, 그 시점에 본 컴포넌트의 mock 의존성을 제거하면 됩니다.

## 한계 및 후속 과제
- 카페 자동 생성과 투표 생성이 별개 트랜잭션이므로, 투표 생성에서 실패하면 카페만 등록된 상태가 남습니다. 후속 작업으로 "다시 시도" 시 동일 카페를 재사용하도록 동작하지만, 백엔드 측 보상(rollback) 또는 카페 정리 API가 추가되면 함께 정비해야 합니다.
- 현재 datetime-local 입력은 사용자의 로컬 시간대를 그대로 받습니다. 백엔드는 종료일을 UTC로 비교하므로 hook에서 `new Date(...).toISOString()`으로 변환합니다. 앞으로 명시적 시간대 선택이 필요해지면 별도 컨트롤로 분리하는 것을 권장합니다.
- 참여자 제한은 백엔드 미지원으로 MOCK_MODE에서만 의미가 있습니다. 실 환경 배포 시 참여자 멀티셀렉트는 백엔드 API 확장 전까지 옵션을 비활성화하거나 안내 문구로 대체하는 것을 검토하세요.
