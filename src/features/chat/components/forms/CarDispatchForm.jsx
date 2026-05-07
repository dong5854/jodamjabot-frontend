import { useState, useEffect } from "react";
import { FormStepper, FormSelect } from "@/components/common/FormControls";
import { apiClient } from "@/lib/apiClient";

export const carDispatchConfig = {
    greeting: "차량배차 매칭을 시작할게요! 배차 대상 그룹을 선택해주세요. 해당 그룹의 모든 인원에게 '운전자', '탑승자', '선택안함' 역할 투표가 발송됩니다.",
    getSummary: (formData) => {
        const parts = [];
        if (formData.group_name) parts.push(`- 대상 그룹: ${formData.group_name}`);
        return parts.length > 0 ? parts.join('\n') : '입력 내용 없음';
    }
};

export function CarDispatchForm({ formData, onChange, isLoading }) {
    const [groups, setGroups] = useState([]);
    
    // 마운트 시 그룹 목록 로드
    useEffect(() => {
        apiClient.get('/api/v1/groups').then(res => res.json()).then(result => {
            if (result.data) {
                const options = result.data.map(g => ({ value: g.id.toString(), label: g.name }));
                setGroups(options);
            }
        }).catch(err => console.error("그룹 리스트 로드 실패:", err));
    }, []);

    // 선택된 그룹이 바뀔 때 group_name 업데이트
    useEffect(() => {
        if (!formData.group_id) return;
        
        const groupName = groups.find(g => g.value === formData.group_id)?.label;
        if (groupName && groupName !== formData.group_name) {
            onChange({ target: { name: "group_name", value: groupName }});
        }
    }, [formData.group_id, groups, formData.group_name, onChange]);

    return (
        <div className="space-y-4">
            <h3 className="text-sm font-extrabold text-gray-800 mb-3 flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-brand-green block"></span>
                차량배차 투표 만들기
            </h3>

            <FormSelect 
                label="대상 그룹 선택"
                name="group_id"
                value={formData.group_id || ""}
                onChange={onChange}
                options={groups}
                disabled={isLoading}
                placeholder="대상 그룹을 선택하세요"
            />
        </div>
    );
}
