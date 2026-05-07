# OptionView UI 구현 프롬프트

> "조담이 챗봇의 설문조사형 채팅 모드인 `OptionView` 화면을 아래 요구사항에 맞게 똑같이 만들어줘. 컴포넌트 분리와 FAB 버튼 디테일이 핵심이야!"

## 1. 전체 레이아웃 (Split Layout)
- **상단 대화창**: 기존 `ConverseView`와 비슷한 대화 이력창을 유지해줘. 단, 제일 첫 메시지는 테마(회식, 간식 등)에 맞춘 봇의 인사말로 고정되게 해줘. 내용이 길어지면 이 영역만 독립적으로 스크롤되도록 `overflow-y-auto`를 줘.
- **하단 설문 폼**: 하단 40% 정도 높이에 고정된 설문 폼(회얀 바탕, 그림자 효과)을 배치해줘. 

## 2. 플로팅 전송 버튼 (FAB)과 파동 애니메이션
- 폼 하단에 흔한 제출 버튼을 두지 마. 대신 폼과 위쪽 대화창이 만나는 **경계선 정중앙(`-translate-y-1/2`)** 우측에 플로팅 액션 버튼(FAB)을 띄워줘.
- 버튼은 동그라미(`w-14 h-14 rounded-full`) 형태에 그라데이션 컬러를 주고, 가운데에 작고 하얀 종이비행기(`Send w-5 h-5`) 아이콘을 넣어줘.
- 위치는 화면이 넓어지더라도 텍스트 컨테이너(`max-w-3xl`)의 우측 끝 라인에 딱 맞춰서 따라다니게 구현해줘.
- **파동 애니메이션 (중요)**: 버튼 뒤에 `bg-brand-yellow` 색상으로 커스텀 애니메이션(`@keyframes gentlePing`)을 달아서, 버튼 바깥으로 은은하게 퍼져나가는 물결 효과를 줘. 크기는 1.4배까지만 커지고 2.5초 간격으로 아주 잔잔하게 숨쉬듯 움직이게 해줘. (로딩 중일 땐 애니메이션 중지)

## 3. 공통 폼 컴포넌트화 (FormControls)
- 입력창을 일일이 만들지 말고, `FormControls.jsx`에 4가지 공통 UI를 만들어서 재사용해줘.
  1. `FormInput`: 기본 텍스트 입력창
  2. `FormTextarea`: 여러 줄 입력창 (리사이즈 불가)
  3. `FormSelect`: `shadcn/ui`의 Select를 활용한 예쁜 드롭다운
  4. `FormStepper`: 좌우에 동그란 -, + 버튼(`lucide-react`)이 달린 인원수 증감 컴포넌트 (가운데 숫자는 직접 입력도 가능, 브라우저 기본 스피너 화살표는 CSS로 숨김 처리)
- **포커스 통일**: 위 4개 컴포넌트를 클릭(포커스)했을 때, 두껍고 흐릿한 외곽선이 생기지 않도록 `focus:ring-0 focus:outline-none`으로 초기화하고, 딱 떨어지는 1px 두께의 초록색 선(`focus:border-brand-green`)만 선명하게 나오도록 완벽히 통일해줘.
- **높이 동기화 (Height Alignment)**: `FormInput`, `FormSelect`, `FormStepper` 3개의 폼 높이가 화면에서 자를 대고 자른 듯 1픽셀 오차 없이 완벽히 똑같아야 해. (패딩 기반, 예: `py-3` 및 `py-1.5` 활용)
- **각진 테마 (Rectangular Look)**: 너무 동글동글한 `rounded-2xl` 대신, 약간 각지고 전문적인 형태인 `rounded-md`를 모든 입력창과 스텝퍼 버튼에 동일하게 적용해 줘.

## 4. 프리미엄 연결형 드롭다운 (Premium Accordion Dropdown)
- **자연스러운 슬라이드 다운**: `FormSelect`의 메뉴창이 버튼을 덮어버리지 않고, 버튼 바로 아래에서 슈루룩 내려오는 아코디언 방식으로 렌더링되게 해줘. (`alignItemWithTrigger={false}`)
- **연결된 UI (Seamless Connection)**: 열린 드롭다운 메뉴가 입력칸과 붕 뜨지 않고 완벽하게 한 덩어리로 이어지게 해줘 (`sideOffset={0}`). 이때, 입력칸의 아랫부분 둥근 모서리가 풀리고 메뉴창 윗부분 모서리도 풀려서 서로 직각으로 빈틈없이 결합되어야 해 (`data-[state=open]:rounded-b-none` 등 활용).
- **프리미엄 스타일링**: 드롭다운 메뉴창 자체에 약간의 투명한 글래스모피즘 효과(`backdrop-blur-xl`)와 아주 부드럽고 넓게 퍼지는 고급 그림자를 달아줘.
- **항목별 호버 상태**: 드롭다운 안의 항목(`SelectItem`)에 마우스를 올리면 기본 칙칙한 회색이 아니라, 조담이 브랜드 컬러에 맞게 연한 초록색 바탕(`bg-green-50`)과 진한 초록색 글자(`text-brand-green`)로 예쁘게 변하게 해줘.

## 5. 테마별 동적 폼 (Dynamic Sub-Forms)
- `THEME_REGISTRY` 패턴을 사용하여 `theme` 파라미터가 'restaurant'면 `RestaurantForm`, 'snack'이면 `SnackForm`을 렌더링해줘.
- 예시로 `RestaurantForm`에는 `FormStepper`로 인원수를, `FormSelect`로 '메뉴 종류(한식, 양식 등)'를 선택하게 하고 제일 밑에 `FormTextarea`로 추가 요청사항을 적게 구성해줘.

### 5-1. 임베드(embed) 테마
- 테마가 `cafe_vote` 처럼 다단계 위저드(자체 단계 관리)와 자체 사이드이펙트(자동생성 → 메뉴 추가/삭제 → 투표 생성) 가 필요한 경우, 표준 폼 시그니처 `(formData, onChange, isLoading)` 대신 임베드 컴포넌트 시그니처 `(onMessage)` 로 갈아끼운다.
- THEME_REGISTRY 항목에 `embed: true` 플래그를 둔다. `OptionView` 는 이 플래그를 보고:
  - `useOptionForm` 호출과 FAB 전송 버튼을 모두 우회한다 (임베드 컴포넌트가 자체적으로 액션을 가지므로).
  - 메시지 상태는 `OptionView` 내부 `useState` 로 보유하고, 임베드 컴포넌트는 `onMessage(role, content)` 콜백으로 단계 전이/완료 시점에 채팅 메시지를 추가한다.
  - 폼 영역의 `max-h` 제약을 `60vh` 로 완화해 위저드 콘텐츠가 충분히 보이도록 한다.
- 첫 인사말은 `THEME_REGISTRY[theme].greeting` 으로 동일하게 주입한다 (표준 패턴과 일관).

## 6. 데이터 제출 및 말풍선 연동
- 전송 버튼(FAB)을 누르면, 폼에 입력/선택한 데이터들을 예쁘게 요약해서 내 말풍선(`UserBubble`)으로 위쪽 대화창에 띄워줘. (예: `- 메뉴: 한식\n- 예산: 3만원`)
- 전송 후에는 봇의 3색 바운스 로딩 인디케이터를 1.5초 정도 띄우고, 그 뒤에 분석 결과 응답을 띄워줘.

## 7. 아키텍처 및 공통 컴포넌트화 (Architecture & Reusability)
- **UI 로직 분리 (Hook Pattern)**: 폼 상태(`formData`), 대화 내역(`messages`), API 통신 로직(`handleSubmit`)은 절대 `OptionView` 내부에 하드코딩하지 마! 모두 `useOptionForm` 커스텀 훅으로 추상화하여 주입받아 사용해줘.
- **공통 대화창 (`MessageList`)**: 상단의 대화 내역과 봇 로딩 애니메이션을 그리는 영역은 `ConverseView`와 100% 동일하므로, `MessageList.jsx` 컴포넌트를 호출해서 재사용해줘.
