/**
 * 전역 Mock 모드 설정 파일
 *
 * MOCK_MODE=true 였던 시기에는 카페 자동생성/투표/단건 조회가 sessionStorage
 * 기반 mock 으로만 살아있었지만, board 통합 listing 이 실제 백엔드를 호출하므로
 * 두 경로가 어긋나 새로 만든 mock 투표가 board 에 안 보이는 문제가 있었다.
 * 이제 모든 도메인이 실제 백엔드를 호출하도록 false 로 고정한다.
 */
export const MOCK_MODE = false;
