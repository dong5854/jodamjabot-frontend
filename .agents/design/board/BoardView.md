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
- **데이터 흐름**: 전체 피드 데이터를 한 번에 Fetch하여(Mock 또는 Real API), 데이터의 타입(`post.type === "notice" | "vote"`)에 따라 알맞은 폼 컴포넌트를 매핑합니다.
