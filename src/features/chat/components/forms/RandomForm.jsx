import { FormTextarea } from "@/components/common/FormControls";

export const randomConfig = {
    greeting: "사다리타기 게임을 세팅해 드릴게요! 참여할 파트원들의 수에 알맞게 당첨 항목 및 꽝 내역을 쉼표로 구분해 모두 적어주세요. (예: 커피, 피자, 꽝, 꽝)",
    getSummary: (formData) => {
        const parts = [];
        if (formData.prizes) parts.push(`- 당첨/꽝 항목 내역: ${formData.prizes}`);
        return parts.length > 0 ? parts.join('\n') : '입력 내용 없음';
    }
};

export function RandomForm({ formData, onChange, isLoading }) {
    return (
        <div className="space-y-4">
            <h3 className="text-sm font-extrabold text-gray-800 mb-3 flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-brand-green block"></span>
                사다리타기 방 만들기
            </h3>

            <FormTextarea 
                label="소속된 그룹의 인원 수에 맞춰 항목을 나열해주세요"
                name="prizes"
                value={formData.prizes || ""}
                onChange={onChange}
                disabled={isLoading}
                placeholder="예: 간식 쏘기, 면제, 카페 쏘기, 꽝"
            />
        </div>
    );
}
