/**
 * cafeService Mock 데이터.
 * 백엔드 미가용 시 카페 자동 생성 / 카페 메뉴 기반 투표 생성 흐름을 그대로 재현합니다.
 */

const SAMPLE_MENUS_BY_CAFE = {
  메가커피: [
    { name: "아메리카노", price: 1500, category: "coffee", description: "깔끔한 베이스의 시그니처 아메리카노" },
    { name: "카페라떼", price: 2500, category: "coffee", description: "부드러운 우유 거품의 라떼" },
    { name: "바닐라라떼", price: 3000, category: "coffee", description: "달콤한 바닐라 시럽이 들어간 라떼" },
    { name: "초코라떼", price: 3000, category: "non-coffee", description: "진한 초콜릿의 비커피 음료" },
    { name: "딸기라떼", price: 3500, category: "non-coffee", description: "생딸기 과육이 살아있는 음료" },
    { name: "크로플", price: 3800, category: "food", description: "겉바속촉의 크루아상 와플" },
  ],
  스타벅스: [
    { name: "아메리카노 Tall", price: 4500, category: "coffee", description: "스타벅스의 정석 아메리카노" },
    { name: "카페 라떼 Tall", price: 5000, category: "coffee", description: "에스프레소와 스팀밀크의 조화" },
    { name: "바닐라 스위트 크림 콜드 브루", price: 5900, category: "coffee", description: "콜드 브루 위에 바닐라 크림" },
    { name: "자몽 허니 블랙티", price: 5400, category: "non-coffee", description: "상큼한 자몽과 꿀의 블랙티" },
    { name: "더블 초콜릿 칩 크림 프라푸치노", price: 6300, category: "non-coffee", description: "초콜릿 칩이 가득한 프라푸치노" },
    { name: "버터 크로와상", price: 4200, category: "food", description: "결결이 살아있는 버터 크로와상" },
    { name: "햄 앤 치즈 클래식 샌드위치", price: 6500, category: "food", description: "하몽과 치즈가 들어간 샌드위치" },
  ],
  default: [
    { name: "아메리카노", price: 3000, category: "coffee", description: "기본 아메리카노" },
    { name: "카페라떼", price: 3500, category: "coffee", description: "우유와 에스프레소" },
    { name: "녹차라떼", price: 4000, category: "non-coffee", description: "고소한 녹차 베이스" },
    { name: "치즈케이크", price: 5500, category: "food", description: "꾸덕한 뉴욕 치즈케이크" },
  ],
};

const pickMenuTemplate = (cafeName) => {
  if (!cafeName) return SAMPLE_MENUS_BY_CAFE.default;
  if (cafeName.includes("메가")) return SAMPLE_MENUS_BY_CAFE.메가커피;
  if (cafeName.includes("스타벅스") || cafeName.toLowerCase().includes("starbucks")) return SAMPLE_MENUS_BY_CAFE.스타벅스;
  return SAMPLE_MENUS_BY_CAFE.default;
};

/**
 * 참여자 후보용 mock 사용자 목록.
 * 실 환경에서는 userService.fetchUsers() (ADMIN 전용) 또는 그룹원 조회 API 응답으로 대체합니다.
 * @returns {Array<{ id: number, username: string, name: string, group: string }>}
 */
export const getMockEligibleUsers = () => [
  { id: 1, username: "admin", name: "관리자", group: "조직문화팀" },
  { id: 2, username: "sjng", name: "성정아", group: "GS" },
  { id: 3, username: "dong", name: "동영", group: "DX" },
  { id: 4, username: "hjkim", name: "김혜진", group: "DX" },
  { id: 5, username: "mskang", name: "강민수", group: "GS" },
  { id: 6, username: "yslee", name: "이연석", group: "조직문화팀" },
];

/**
 * 자동 생성된 카페 응답 mock.
 * 백엔드 CafeResponse 스키마와 동일한 형태를 반환합니다.
 * @param {string} name
 * @returns {{
 *   id: number,
 *   name: string,
 *   address: string | null,
 *   menu_items: Array<{
 *     id: number,
 *     cafe_id: number,
 *     name: string,
 *     price: number | null,
 *     description: string | null,
 *     category: string | null,
 *   }>,
 * }}
 */
export const getMockGeneratedCafe = (name) => {
  const cafeId = Math.floor(Math.random() * 10000) + 1000;
  const template = pickMenuTemplate(name);
  return {
    id: cafeId,
    name: name || "샘플 카페",
    address: null,
    menu_items: template.map((item, idx) => ({
      id: cafeId * 100 + idx + 1,
      cafe_id: cafeId,
      ...item,
    })),
  };
};

/**
 * 신규 메뉴 항목 추가 mock.
 * 백엔드 MenuItemResponse 스키마와 동일한 형태를 반환합니다.
 * @param {number} cafeId
 * @param {{ name: string, price: number | null, description: string | null, category: string | null }} payload
 */
export const getMockAddedMenuItem = (cafeId, payload) => ({
  id: Math.floor(Math.random() * 100000) + 50000,
  cafe_id: cafeId,
  name: payload.name,
  price: payload.price ?? null,
  description: payload.description ?? null,
  category: payload.category ?? null,
});

/**
 * 카페 메뉴 기반 투표 생성 응답 mock.
 * 백엔드 VoteResponse 스키마와 동일한 형태를 반환합니다.
 * @param {{
 *   cafe: ReturnType<typeof getMockGeneratedCafe>,
 *   payload: {
 *     title: string,
 *     end_date: string,
 *     is_anonymous: boolean,
 *     allow_add_option: boolean,
 *     allow_multiple_choice: boolean,
 *     creator_id: number,
 *     event_id: number | null,
 *     category: string | null,
 *   },
 * }} params
 */
export const getMockCreatedVote = ({ cafe, payload }) => {
  const filteredMenus = payload.category
    ? cafe.menu_items.filter((m) => m.category === payload.category)
    : cafe.menu_items;

  const voteId = Math.floor(Math.random() * 10000) + 5000;

  const vote = {
    id: voteId,
    title: payload.title,
    end_date: payload.end_date,
    is_anonymous: payload.is_anonymous,
    allow_add_option: payload.allow_add_option,
    allow_multiple_choice: payload.allow_multiple_choice,
    creator_id: payload.creator_id,
    event_id: payload.event_id ?? null,
    status: "IN_PROGRESS",
    // 참여자 화이트리스트는 백엔드 미지원이라 mock 전용 메타데이터로 보관.
    // 빈 배열/undefined = 모든 사용자 참여 가능.
    participant_ids: Array.isArray(payload.participant_ids) ? payload.participant_ids : [],
    options: filteredMenus.map((menu, idx) => ({
      id: voteId * 100 + idx + 1,
      title: menu.name,
      text: menu.name,
      vote_count: 0,
      voter_ids: [],
    })),
  };

  // /vote/[id] 페이지 mock 조회/항목추가가 같은 객체를 참조하도록 sessionStorage 에 보관
  if (typeof window !== "undefined") {
    try {
      sessionStorage.setItem(`mockVote:${voteId}`, JSON.stringify(vote));
    } catch {
      // sessionStorage 사용 불가시 무시 (페이지 새로고침 시 데이터 손실됨)
    }
  }

  return vote;
};
