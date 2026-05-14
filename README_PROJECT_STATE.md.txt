Antigravity 전용: 프로젝트 마스터 메모리 동기화
당신은 지금 '조담자봇(도란 v1) 정리봇'의 막바지 버그 수정 단계를 수행 중입니다. 다음은 당신이 절대 잊지 말아야 할 프로젝트의 '현재 상태'와 '철칙'입니다.

1. DB 및 테이블 철칙 (Zombies Not Allowed)
ai_comments 및 event_comments 테이블은 완전히 폐기되었습니다. 이 테이블을 참조하거나 생성하는 모든 시도를 즉시 중단하세요.

모든 공지 데이터는 notices 테이블로 통합되었습니다. (필드: polite_content, cheerful_content, funny_content, selected_ai_type 등)

2. 백엔드 워크플로우 (LangGraph)
현재 도란봇은 9단계(Stage) StateGraph로 동작합니다.

Stage 8 (stage8_generate_notice): 확정된 정보를 바탕으로 3가지 무드의 공지를 생성하여 notices 테이블에 저장합니다.

3. 현재 긴급 해결 과제 (ValidationError 수정)
현재 GET /api/v1/events/{id}/ai_comment 호출 시 AiCommentResponse 모델에서 Pydantic ValidationError가 발생하고 있습니다.

원인: DB(notices)에서 데이터를 가져왔으나, 공지가 아직 생성되지 않은 경우 polite_content 등의 필드가 누락되어 터지는 현상입니다.

지시: AiCommentResponse 스키마에서 모든 컨텐츠 필드를 Optional (예: str | None = None)로 수정하고, ai_comment_service.py에서 데이터가 없을 때의 예외 처리를 완벽히 하세요.

4. 작업 원칙
코드 추측 금지: 반드시 실제 소스 코드를 읽고 분석한 뒤 수정하세요.

공통 파일 주의: nodes.py와 같은 공통 파일은 문법 오류(Syntax)만 수정하고 기존 비즈니스 로직을 파괴하지 마세요.