export const MOCK_DELAY = 800; // API 지연 시뮬레이션 (ms)

export const MOCK_BOARD_DATA = [
    {
        id: 1,
        type: "notice",
        title: "5월 전사 회식 일정 확정 안내",
        content: "안녕하세요, 이번 달 전사 회식 일정이 확정되어 안내해 드립니다.\n\n- 일시: 2026년 5월 15일 (금) 18:00\n- 장소: 본 게시물 아래의 메뉴 투표 결과에 따라 확정 예정\n\n오랜만에 전 구성원이 다 같이 모이는 자리인 만큼, 특별한 사유가 없으시다면 꼭 참석해 주시기 바랍니다!",
        author: "조직문화팀",
        createdAt: "2026-05-01T10:00:00Z",
        isActive: true, // 게시물 유효 여부
    },
    {
        id: 2,
        type: "vote",
        title: "5월 회식 메뉴 선정 투표",
        content: "이번 달 회식 메뉴를 골라주세요! 가장 많은 표를 얻은 메뉴로 이번 주 금요일 회식이 진행됩니다. (익명 투표입니다)",
        options: [
            { id: 1, label: "삼겹살 (돼지고기)", votes: 12 },
            { id: 2, label: "참치회 (해산물)", votes: 5 },
            { id: 3, label: "소고기 오마카세", votes: 8 },
            { id: 4, label: "호텔 뷔페", votes: 2 },
        ],
        author: "조직문화팀",
        createdAt: "2026-05-04T15:30:00Z",
        isActive: true, // 투표 진행 중 여부
    },
    {
        id: 3,
        type: "vote",
        title: "5월 회식 날짜 선정 투표",
        content: "메뉴 투표와 함께 회식 날짜도 정하고자 합니다. 본인이 참석하기 가장 편한 날짜를 하나만 골라주세요!\n(가장 많은 분들이 참석 가능한 날짜로 최종 확정됩니다.)",
        options: [
            { id: 1, label: "5월 14일 (목) 저녁", votes: 4 },
            { id: 2, label: "5월 15일 (금) 저녁", votes: 15 },
            { id: 3, label: "5월 21일 (목) 저녁", votes: 3 },
            { id: 4, label: "5월 22일 (금) 저녁", votes: 8 },
        ],
        author: "조직문화팀",
        createdAt: "2026-05-04T16:00:00Z",
        isActive: true, // 투표 진행 중 여부
    },
    {
        id: 4,
        type: "vote",
        title: "[차량배차] 역할 투표 (그룹: 전체)",
        content: "차량배차 매칭을 시작할게요! 배차 대상 그룹 및 참여자를 선택해주세요. 참여자들에게는 '운전자', '탑승자', '선택안함' 역할 투표가 발송됩니다.",
        options: [
            { id: 1, label: "운전자", votes: 2 },
            { id: 2, label: "탑승자", votes: 4 },
            { id: 3, label: "선택안함", votes: 1 },
        ],
        author: "시스템",
        createdAt: "2026-05-07T08:00:00Z",
        isActive: true,
    }
];

export const mockCompletedEvents = [
    {
        id: 101,
        creator_id: 1,
        event_name: "2026년 5월 전사 회식",
        title: "2026년 5월 전사 회식",
        target_month: 5,
        meal_type: "DINNER",
        final_date: "2026-05-15",
        final_restaurant: "판교 삼겹살 맛집",
        status: "COMPLETED",
        created_at: "2026-05-01T10:00:00Z",
    },
    {
        id: 102,
        creator_id: 2,
        event_name: "4월 개발팀 런치",
        title: "4월 개발팀 런치",
        target_month: 4,
        meal_type: "LUNCH",
        final_date: "2026-04-10",
        final_restaurant: "강남역 스시 전문점",
        status: "COMPLETED",
        created_at: "2026-04-01T09:00:00Z",
    }
];

export const mockSummaryComments = {
    101: {
        id: 1,
        event_id: 101,
        polite_comment: "임직원 여러분께, 전사 회식 일정이 확정되어 안내드립니다.\n\n[ 행사 안내 ]\n• 일시: 2026년 5월 15일(금) 저녁\n• 장소: 판교 삼겹살 맛집\n\n맛있는 저녁 식사와 함께 즐거운 시간을 보내고자 하오니 부디 참석하시어 자리를 빛내주시길 바랍니다. 바쁘시더라도 많은 관심과 참여 부탁드립니다. 감사합니다.",
        cheerful_comment: "🎉 드디어 기다리던 회식 일정이 확정되었어요! 🥳\n\n⏰ 언제: 2026년 5월 15일(금) 저녁\n📍 어디서: 판교 삼겹살 맛집\n\n맛있는 고기 파티가 열립니다! 🥓🍖 스트레스는 날려버리고, 동료들과 함께 즐거운 추억 만들어요! 많이 많이 참석해주세요! ✨",
        funny_comment: "속보! 🚨 판교에 미식 테러 예고! 🐷\n\n📌 타겟 일시: 2026년 5월 15일(금) 저녁\n📌 테러 장소: 판교 삼겹살 맛집\n\n범인은 바로 '삼겹살 맛집'으로 밝혀졌습니다. 🚨 칼퇴 후 바로 집합! 불참 시, 옆자리 동료의 삼겹살 쌈 싸는 소리에 밤새 시달릴 수 있습니다. 🤫 모두 모여 지방 충전하고 스트레스 날려버립시다! 🏃‍♂️💨",
        created_at: "2026-05-07T10:00:00Z"
    },
    102: {
        id: 2,
        event_id: 102,
        polite_comment: "개발팀 여러분, 점심 회식 일정이 확정되어 안내드립니다.\n\n[ 행사 안내 ]\n• 일시: 2026년 4월 10일(금) 점심\n• 장소: 강남역 스시 전문점\n\n바쁘시겠지만 함께 모여 맛있는 식사를 나누며 소통하는 시간이 되었으면 좋겠습니다. 감사합니다.",
        cheerful_comment: "🍣 개발팀 점심 회식 확정! 🍣\n\n⏰ 언제: 2026년 4월 10일(금) 점심\n📍 어디서: 강남역 스시 전문점\n\n맛있는 초밥 먹고 오후 업무도 화이팅해요! 모두 함께 즐거운 런치 타임 가져요! 🍱✨",
        funny_comment: "버그 잡느라 고생하는 개발팀! 🐛 초밥으로 힐링합시다! 🍣\n\n📌 타겟 일시: 2026년 4월 10일(금) 점심\n📌 접선 장소: 강남역 스시 전문점\n\n초밥 한 점에 버그 하나 퇴치! 😆 맛점하고 칼퇴 기원합니다! 🚀",
        created_at: "2026-04-05T10:00:00Z"
    }
};
