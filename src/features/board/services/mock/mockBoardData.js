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
