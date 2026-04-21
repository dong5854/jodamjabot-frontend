import { FormInput, FormStepper, FormSelect, FormTextarea, FormRadioGroup } from "@/components/common/FormControls";

export const restaurantConfig = {
    greeting: "회식 장소 추천을 도와드릴게요! 참석 인원과 원하시는 분위기, 예산을 아래 폼에 입력해 주시면 조건에 꼭 맞는 장소를 찾아드리겠습니다.",
    getSummary: (formData) => {
        const parts = [];
        if (formData.peopleCount) parts.push(`- 인원: ${formData.peopleCount}명`);
        if (formData.budget) parts.push(`- 예산: ${formData.budget}`);
        if (formData.menuType) parts.push(`- 메뉴: ${formData.menuType}`);
        if (formData.atmosphere) parts.push(`- 분위기: ${formData.atmosphere}`);
        if (formData.additionalRequest) parts.push(`- 추가요청: ${formData.additionalRequest}`);
        return parts.length > 0 ? parts.join('\n') : '입력 내용 없음';
    }
};

export function RestaurantForm({ formData, onChange, isLoading }) {
    const menuOptions = [
        { value: "한식", label: "한식 (고기, 찌개 등)" },
        { value: "일식", label: "일식 (회, 이자카야)" },
        { value: "양식", label: "양식 (파스타, 스테이크)" },
        { value: "중식", label: "중식" },
        { value: "상관없음", label: "상관없음" }
    ];

    const atmosphereOptions = [
        { value: "활기찬", label: "🍻 시끌벅적 활기찬 분위기" },
        { value: "조용한", label: "💬 조용히 대화하기 좋은 룸" },
        { value: "힙한", label: "✨ 트렌디하고 힙한 핫플" }
    ];

    return (
        <div className="space-y-4">
            <h3 className="text-sm font-extrabold text-gray-800 mb-3 flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-brand-green block"></span>
                회식 장소 상세 조건
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormStepper 
                    label="참석 인원 (명)"
                    name="peopleCount"
                    value={formData.peopleCount}
                    onChange={onChange}
                    disabled={isLoading}
                />
                <FormInput 
                    label="인당 예산"
                    name="budget"
                    value={formData.budget}
                    onChange={onChange}
                    disabled={isLoading}
                    placeholder="예: 3만원"
                />
            </div>

            <FormSelect 
                label="메뉴 종류"
                name="menuType"
                value={formData.menuType}
                onChange={onChange}
                disabled={isLoading}
                placeholder="메뉴를 선택하세요"
                options={menuOptions}
            />

            <FormRadioGroup 
                label="선호하는 분위기"
                name="atmosphere"
                value={formData.atmosphere}
                onChange={onChange}
                disabled={isLoading}
                options={atmosphereOptions}
            />

            <FormTextarea 
                label="추가 요청사항 (선택)"
                name="additionalRequest"
                value={formData.additionalRequest}
                onChange={onChange}
                disabled={isLoading}
                placeholder="예: 조용한 룸이 있는 곳, 예산은 인당 3만원 등"
            />
        </div>
    );
}
