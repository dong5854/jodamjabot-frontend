import { useState, useEffect } from "react";
import { FormInput, FormMultiSelect, FormStepper } from "@/components/common/FormControls";
import { apiClient } from "@/lib/apiClient";

export const luckyDrawConfig = {
    greeting: "행운의 제비뽑기를 준비해 드릴게요! 뽑기를 진행할 그룹들을 선택하고 당첨 인원수를 입력해 주세요.",
    getSummary: (formData) => {
        const parts = [];
        if (formData.group_names && formData.group_names.length > 0) {
            parts.push(`- 선택된 그룹: ${formData.group_names.join(', ')}`);
        }
        if (formData.winner_count) parts.push(`- 당첨 인원: ${formData.winner_count}명`);
        return parts.length > 0 ? parts.join('\n') : '입력 내용 없음';
    }
};

export function LuckyDrawForm({ formData, onChange, isLoading }) {
    const [groups, setGroups] = useState([]);

    // 마운트 시 그룹 목록 로드
    useEffect(() => {
        apiClient.get('/api/v1/groups').then(res => res.json()).then(result => {
            if (result.data) {
                const options = result.data.map(g => ({ value: g.name, label: g.name }));
                setGroups(options);
            }
        }).catch(err => console.error("그룹 리스트 로드 실패:", err));
    }, []);

    return (
        <div className="space-y-4">
            <h3 className="text-sm font-extrabold text-gray-800 mb-3 flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-brand-yellow block"></span>
                제비뽑기 세팅
            </h3>
            
            <FormMultiSelect 
                label="그룹 선택 (다중 가능)"
                name="group_names"
                value={formData.group_names || []}
                onChange={onChange}
                options={groups}
                disabled={isLoading}
                placeholder="대상 그룹을 선택해 주세요"
            />

            <FormStepper 
                label="당첨자 수"
                name="winner_count"
                value={formData.winner_count || "1"}
                onChange={onChange}
                disabled={isLoading}
            />
        </div>
    );
}
