# FormControls 디자인 및 구현 가이드

조담이(JODAMI) 프로젝트의 모든 입력 폼 요소는 일관된 사용자 경험(UX)과 시각적 완벽함을 제공하기 위해 `src/components/common/FormControls.jsx`에 정의된 공통 컴포넌트들을 사용합니다. `shadcn/ui`를 기반으로 하지만 조담이 브랜드에 맞춰 고도화된 스타일을 적용했습니다.

## 1. 핵심 디자인 원칙 (Design Principles)

- **절대적 규격 통일 (Strict Dimensions)**: 
  모든 폼 컨트롤(`Input`, `Textarea`, `Select`, `Stepper`, `RadioGroup`)의 높이는 1픽셀의 오차도 없이 `46px`로 고정됩니다 (`!h-[46px]`). 여러 컴포넌트가 한 화면에 배치될 때 완벽한 시각적 정렬을 보장합니다.
- **포커스 링 제거 및 브랜드 컬러 적용**: 
  브라우저나 `shadcn/ui`에서 기본으로 제공하는 파란색 계열의 포커스 링(`focus-visible:ring-ring`)을 모두 강제 제거(`!ring-0`, `!outline-none`)했습니다. 포커스 시 테두리 색상만 브랜드 컬러(`brand-green`)로 변경되어 훨씬 깔끔하고 세련된 느낌을 줍니다.
- **공유 디자인 토큰 (Shared Design Tokens)**: 
  테두리(`border-gray-200`), 배경색(`bg-gray-50/50`), 모서리 둥글기(`rounded-md`) 등의 속성을 `DESIGN_TOKENS` 상수로 통합 관리하여 하나를 수정하면 전체 폼 요소가 동시에 동기화되도록 설계했습니다.

---

## 2. 제공되는 컴포넌트 (Components)

### 1) `FormInput`
- **용도**: 일반적인 단일 줄 텍스트 입력창.
- **특징**: `46px` 고정 높이 적용, 비활성화(disabled) 상태 스타일링 완비.

### 2) `FormTextarea`
- **용도**: 여러 줄 텍스트 입력창 (추가 요청사항 등).
- **특징**: 기본적으로 `FormInput`과 완벽히 동일한 높이(`46px`)에서 시작하도록 강제되며, 임의로 사이즈 조절을 불가능하게 막아(`resize-none`) 레이아웃 붕괴를 방지합니다.

### 3) `FormSelect` (★ 핵심 커스텀 요건)
- **용도**: 옵션 선택을 위한 드롭다운 컴포넌트.
- **디자인 고도화 사항**:
  - **입력창과 동일한 너비 보장**: 내부적으로 `w-[var(--anchor-width)]`를 적용해 팝업창 너비가 입력칸의 너비와 100% 일치하도록 보장합니다.
  - **플로팅(Floating) 팝업**: 입력칸과 팝업창이 붙어있지 않고 아주 살짝 떨어져(`sideOffset={4}`) 공중에 떠 있는 듯한 세련된 모서리 둥근 레이아웃(`rounded-md`)을 구현했습니다.
  - **고급스러운 여백 스크롤바**: 항목이 4개 이상일 때 스크롤이 생기도록 최대 높이(`max-h-[160px]`, 약 3.5개 항목 표시)를 제한했습니다. 스크롤바는 투명 여백(`bg-clip-padding`, `border-[3px] border-transparent`)을 활용해 오른쪽 벽에 딱 붙지 않는 둥근 형태(`rounded-full`)의 네이티브 커스텀 스크롤바를 구현했습니다.
  - **빈 값(Empty) 처리 완벽화**: 컴포넌트 마운트 시 값이 없을 경우 에러나 프리징을 방지하기 위해 `defaultValue` 패턴 대신 제어 컴포넌트로 전환(`value={value || ""}`)하고 히든(hidden) 빈 문자열 아이템을 추가해 완벽한 생명주기를 가집니다.

### 4) `FormStepper`
- **용도**: 인원수 등 단순 숫자를 빠르게 증감시킬 때 사용.
- **특징**: 좌우에 `+`, `-` 버튼을 배치하고 중앙에 Input을 놓아, 별도의 키보드 입력 없이도 터치나 클릭만으로 값을 쉽게 제어할 수 있게 만들었습니다. 내부 `input[type="number"]`의 기본 화살표 스피너는 CSS로 가려 두었습니다.

### 5) `FormRadioGroup`
- **용도**: 여러 개의 선택지 중 하나를 직관적으로 고를 때 사용.
- **디자인 고도화 사항**: 
  - 기본 제공되는 까만색 라디오를 걷어내고, 조담이 브랜드 컬러에 맞춘 **녹색 테두리 + 내부 녹색 둥근 점** 형태의 클래식한 라디오 버튼으로 커스터마이징했습니다.
  - 선택된 옵션 컨테이너 박스 전체의 배경색이 하얗게 돋보이며(`bg-white`), `brand-green` 테두리와 은은한 링(ring) 효과를 줍니다.

---

## 3. 사용 예시 (Usage)

해당 폼 요소들은 독립적으로도 사용 가능하며, 객체 상태(`formData`)와 `onChange` 핸들러를 묶어서 사용하면 매우 효율적입니다.

```jsx
import { FormInput, FormSelect, FormRadioGroup } from "@/components/common/FormControls";

// ...컴포넌트 내부
const [formData, setFormData] = useState({});

const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
};

return (
    <div className="space-y-4">
        <FormInput 
            label="인당 예산"
            name="budget"
            value={formData.budget}
            onChange={handleChange}
            placeholder="예: 3만원"
        />
        <FormSelect 
            label="메뉴 종류"
            name="menuType"
            value={formData.menuType}
            onChange={handleChange}
            placeholder="메뉴를 선택하세요"
            options={[
                { value: "한식", label: "한식 (고기, 찌개 등)" },
                { value: "중식", label: "중식" }
            ]}
        />
    </div>
);
```
