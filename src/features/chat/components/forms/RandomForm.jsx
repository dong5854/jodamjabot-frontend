import { FormInput, FormTextarea } from "@/components/common/FormControls";

export const randomConfig = {
    greeting: "사다리타기 게임을 세팅해 드릴게요! 참여할 파트원들의 이름이나 인원수, 당첨 항목을 아래에 적어주세요.",
    getSummary: (formData) => {
        const parts = [];
        if (formData.participants) parts.push(`- 참여자 명단: ${formData.participants}`);
        if (formData.additionalRequest) parts.push(`- 당첨 항목: ${formData.additionalRequest}`);
        return parts.length > 0 ? parts.join('\n') : '입력 내용 없음';
    }
};

export function RandomForm({ formData, onChange, isLoading }) {
    return (
        <div className="space-y-4">
            <h3 className="text-sm font-extrabold text-gray-800 mb-3 flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-brand-green block"></span>
                사다리타기 세팅
            </h3>
            
            <FormInput 
                label="참여자 명단 (쉼표로 구분)"
                name="participants"
                value={formData.participants}
                onChange={onChange}
                disabled={isLoading}
                placeholder="예: 김철수, 이영희, 박지민"
            />

            <FormTextarea 
                label="당첨 항목 설정"
                name="additionalRequest"
                value={formData.additionalRequest}
                onChange={onChange}
                disabled={isLoading}
                placeholder="예: 커피 쏘기 1명, 면제 2명"
            />
        </div>
    );
}
