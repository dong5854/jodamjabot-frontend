import { FormInput, FormSelect, FormTextarea } from "@/components/common/FormControls";

export const snackConfig = {
    greeting: "탕비실 간식 추천을 도와드릴게요! 선호하는 간식 종류나 총 예산을 알려주시면 임직원들이 만족할 만한 리스트를 뽑아드릴게요.",
    getSummary: (formData) => {
        const parts = [];
        if (formData.budget) parts.push(`- 총 예산: ${formData.budget}`);
        if (formData.snackType) parts.push(`- 선호 타입: ${formData.snackType}`);
        if (formData.additionalRequest) parts.push(`- 제외/추가요청: ${formData.additionalRequest}`);
        return parts.length > 0 ? parts.join('\n') : '입력 내용 없음';
    }
};

export function SnackForm({ formData, onChange, isLoading }) {
    const snackOptions = [
        { value: "단짠 혼합", label: "단짠 혼합 (과자/젤리)" },
        { value: "건강식", label: "건강식 (견과류/프로틴바)" },
        { value: "음료 위주", label: "음료 위주 (커피/탄산수)" },
        { value: "다양하게", label: "최대한 다양하게" }
    ];

    return (
        <div className="space-y-4">
            <h3 className="text-sm font-extrabold text-gray-800 mb-3 flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-brand-green block"></span>
                탕비실 간식 상세 조건
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormInput 
                    label="총 예산"
                    name="budget"
                    value={formData.budget}
                    onChange={onChange}
                    disabled={isLoading}
                    placeholder="예: 월 30만원"
                />
                <FormSelect 
                    label="선호 간식 타입"
                    name="snackType"
                    value={formData.snackType}
                    onChange={onChange}
                    disabled={isLoading}
                    placeholder="타입을 선택하세요"
                    options={snackOptions}
                />
            </div>

            <FormTextarea 
                label="제외 항목 및 추가 요청 (선택)"
                name="additionalRequest"
                value={formData.additionalRequest}
                onChange={onChange}
                disabled={isLoading}
                placeholder="예: 견과류 알러지 있음, 제로음료 필수"
            />
        </div>
    );
}
