# BoardView Design & Architecture

## 역할 (Role)
게시판의 메인 컨트롤러이자 개별 카드들의 형태를 규격화하는 **외곽 래퍼(Wrapper)**입니다. 개별 Form 컴포넌트(NoticeForm, VoteForm)는 자신의 외관 테두리나 그림자를 독립적으로 갖지 않으며, 오직 `BoardView`만이 전체 피드에 일관된 외곽 스타일을 부여합니다.

## 레이아웃 및 렌더링 규격
- **규격화된 카드 컨테이너**: 피드 목록 렌더링 시, 각 아이템은 반드시 아래의 그라데이션 테두리 래퍼로 감싸져야 합니다.
  ```jsx
  <div className="relative rounded-xl bg-gradient-to-br from-brand-green via-[#10B981] to-brand-yellow p-[2px] shadow-sm hover:shadow-md transition-shadow">
      {/* 내부 컴포넌트 (NoticeForm, VoteForm) 렌더링 */}
  </div>
  ```
- 이 구조를 통해 개별 카드 내부의 내용물이 달라져도 시각적으로 통일된 보드 피드의 룩앤필을 유지할 수 있습니다.

## 데이터 흐름 (백엔드 통합 listing 기반)
- 데이터 소스: 백엔드 `GET /api/v1/board/posts` (ADR-0006). 더 이상 mock 데이터를 사용하지 않습니다 (`mockBoardData.js` 제거됨).
- `boardService.getPosts({ limit, offset })` 가 단일 API 호출로 vote/event 항목을 한 번에 받아오며, 응답을 `adaptBoardItem` 어댑터로 BoardView 의 post 형태로 매핑합니다.
- 응답 항목은 `type` discriminator(`"vote" | "notice" | "task"`) 로 구분되며, BoardView 가 type 별로 분기 렌더링합니다.
  - `notice` → `NoticeForm`
  - `vote` → `VoteView` (내부에서 category 에 따라 개별 VoteForm 으로 분기)
  - `task` → `TaskView` (내부에서 status 에 따라 개별 TaskForm 으로 분기)
- 자세한 구조는 [ViewFormPattern.md](./ViewFormPattern.md)를 참고하세요.
- 로딩(스켈레톤), 빈 상태("게시물이 없습니다"), 에러(빨간 박스) 모두 명시적으로 분기합니다.

## 액션
- `submitVote(postId, optionId)` → 백엔드 `POST /api/v1/votes/{vote_id}/submit`
- `closeVote(postId)` → 백엔드 `POST /api/v1/votes/{vote_id}/close`
- `deletePost(postId)` → 백엔드 통합 삭제 API 가 없어 명시적 미지원 에러를 던지고 사용자에게 alert. 백엔드 추가 후 endpoint 만 교체하면 됩니다.

## 한계 / 후속 과제
- Notice 도메인 통합은 ADR-0006 v1 범위 외라 BoardView 에는 노출되지 않음. 백엔드가 listing 에 notice 를 합치면 자동 노출.
- 페이지네이션(다음 페이지 로딩) 은 v1 에서 단일 페이지(20개)만 호출. 무한 스크롤/페이지네이터는 후속 작업.
