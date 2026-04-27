import { FormInput } from "@/components/common/FormControls";

export const luckyDrawConfig = {
    greeting: "행운의 제비뽑기를 준비해 드릴게요! 뽑기를 진행할 그룹 이름과 당첨 인원수를 입력해 주세요.",
    getSummary: (formData) => {
        const parts = [];
        if (formData.group_name) parts.push(`- 그룹 이름: ${formData.group_name}`);
        if (formData.winner_count) parts.push(`- 당첨 인원: ${formData.winner_count}명`);
        return parts.length > 0 ? parts.join('\n') : '입력 내용 없음';
    }
};

export function LuckyDrawForm({ formData, onChange, isLoading }) {
    return (
        <div className="space-y-4">
            <h3 className="text-sm font-extrabold text-gray-800 mb-3 flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-brand-yellow block"></span>
                제비뽑기 세팅
            </h3>
            
            <FormInput 
                label="그룹 이름"
                name="group_name"
                value={formData.group_name || ""}
                onChange={onChange}
                disabled={isLoading}
                placeholder="예: engineering, marketing"
            />

            <FormInput 
                label="당첨자 수"
                name="winner_count"
                type="number"
                min="1"
                value={formData.winner_count || ""}
                onChange={onChange}
                disabled={isLoading}
                placeholder="예: 2"
            />
        </div>
    );
}
