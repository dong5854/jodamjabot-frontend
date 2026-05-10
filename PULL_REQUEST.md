## 💡 개요
- **목적**: 조담자봇 일정 생성 워크플로우(Stage 1 ~ 3a)의 프론트엔드 연동 및 실시간 상태 모니터링 시스템 구축
- **핵심 가치**: 사용자가 일정 생성부터 투표, 확정까지의 전 과정을 시각적으로 확인하고, 백엔드 에이전트의 상태와 동기화된 UI를 경험할 수 있도록 개선

## 📝 작업 내용
### 1. 워크플로우 엔진 및 상태 관리 통합
- [x] `EventContext` 구축: 전역에서 행사 상태(ID, Status, Next Node)를 관리하는 컨텍스트 레이어 추가
- [x] `EventProvider` 적용: `RootLayout`에 주입하여 모든 페이지에서 워크플로우 데이터 접근 가능하도록 구현
- [x] `scheduleApiService` 확장: 행사 초기화(`init`), 후보 추출(`extract`), 행사 확정(`confirm`) API 연동 완료

### 2. Workflow Debug Monitor 구현 (Stage 1 요구사항)
- [x] 실시간 모니터링 컴포넌트: `ScheduleCreatePage` 및 `VoteForm` 상단에 디버그 모니터 삽입
- [x] 데이터 동기화: 투표 상세 진입 시 자동으로 연관된 부모 행사의 상태를 fetch하여 모니터에 반영
- [x] EID 추적: 다양한 페이로드 구조(`eventId`, `event_id`, `payload.event_id` 등)에 대응하는 강건한 ID 추출 로직 적용

### 3. 게시판(Board) UI/UX 최적화
- [x] **행사 카드 블랙리스트**: 게시판 피드에서 `event` 타입의 카드를 필터링하여 투표와 공지에 집중하도록 개선
- [x] **확정 결과 UI**: 일정 확정(`DATE_CONFIRMED`) 시 투표 폼을 읽기 전용으로 전환하고 '확정된 날짜' 배너 노출
- [x] **자동 상태 갱신**: 관리자가 투표 종료 시 즉시 워크플로우 단계를 전이(Stage 3 -> 4)시키고 UI를 업데이트하는 로직 구현

### 4. 코드 정화 및 안정성 확보
- [x] 불필요한 파일 제거: 레거시 테스트용 `mockIntakeApi.js` 삭제
- [x] 런타임 에러 수정: `useCallback` 누락 및 `scheduleApiService` 참조 오류 해결
- [x] DB 정화 완료: `thread_id`가 없는 유물 데이터 28건 일괄 삭제 (SQLAlchemy Cascade 적용)

## 🔗 관련 이슈
- Resolved: # (일정 생성 및 투표 연동 워크플로우 통합 건)

## 🛠️ 테스트 방법
1. **일정 생성**: `/schedule/create` 페이지에서 단계별로 진행하며 상단 Debug Monitor의 Stage 배지 및 Status가 변하는지 확인
2. **투표 연동**: 생성된 투표 카드 진입 시 부모 Event ID가 모니터에 정상적으로 잡히는지 확인
3. **투표 종료**: 관리자 모드에서 투표 종료 버튼 클릭 시, 모니터 상태가 `DATE_CONFIRMED`로 바뀌고 '확정된 날짜' 배너가 나타나는지 확인
4. **게시판 확인**: 메인 보드 피드에 원본 'Event' 카드가 노출되지 않고 필터링되는지 확인
