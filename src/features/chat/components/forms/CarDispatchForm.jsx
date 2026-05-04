import { useState, useEffect } from "react";
import { FormStepper, FormSelect } from "@/components/common/FormControls";
import { apiClient } from "@/lib/apiClient";

export const carDispatchConfig = {
    greeting: "차량배차 매칭을 시작할게요! 배정할 차량 대수와 배차 대상 그룹 및 참여자를 선택해주세요. 참여자들에게는 '운전자', '탑승자', '선택안함' 역할 투표가 발송됩니다.",
    getSummary: (formData) => {
        const parts = [];
        if (formData.car_count) parts.push(`- 배정 차량 대수: ${formData.car_count}대`);
        if (formData.group_name) parts.push(`- 대상 그룹: ${formData.group_name}`);
        if (formData.participant_ids) parts.push(`- 참여 인원: ${formData.participant_ids.length}명`);
        return parts.length > 0 ? parts.join('\n') : '입력 내용 없음';
    }
};

export function CarDispatchForm({ formData, onChange, isLoading }) {
    const [groups, setGroups] = useState([]);
    const [users, setUsers] = useState([]);
    
    // 마운트 시 그룹 목록 로드
    useEffect(() => {
        apiClient.get('/api/v1/groups').then(res => res.json()).then(result => {
            if (result.data) {
                const options = result.data.map(g => ({ value: g.id.toString(), label: g.name }));
                setGroups(options);
            }
        }).catch(err => console.error("그룹 리스트 로드 실패:", err));
    }, []);

    // 선택된 그룹이 바뀔 때 사용자 목록 로드
    useEffect(() => {
        // 그룹 해제 시 리스트 초기화
        if (!formData.group_id) {
            setUsers([]);
            return;
        }
        
        // 그룹 선택 시 그룹명(이름)도 업데이트 해둠 (백엔드 group_name 필드용)
        const groupName = groups.find(g => g.value === formData.group_id)?.label;
        if (groupName) {
            onChange({ target: { name: "group_name", value: groupName }});
        }
        
        apiClient.get(`/api/v1/groups/${formData.group_id}/users`).then(res => res.json()).then(result => {
            if (result.data) {
                setUsers(result.data);
                // 새 그룹 로드 시 기존 선택된 유저 ID 초기화
                onChange({ target: { name: "participant_ids", value: [] }});
            }
        }).catch(err => console.error("사용자 리스트 로드 실패:", err));
    }, [formData.group_id, groups]); // onChange 의존성 생략 (무한루프 방지)

    const handleUserToggle = (userId) => {
        const prev = formData.participant_ids || [];
        const next = prev.includes(userId) ? prev.filter(id => id !== userId) : [...prev, userId];
        onChange({ target: { name: "participant_ids", value: next }});
    };

    return (
        <div className="space-y-4">
            <h3 className="text-sm font-extrabold text-gray-800 mb-3 flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-brand-green block"></span>
                차량배차 투표 만들기
            </h3>

            <FormStepper 
                label="배정할 차량 대수 (최소 1대)"
                name="car_count"
                value={formData.car_count || "1"}
                onChange={onChange}
                disabled={isLoading}
            />

            <FormSelect 
                label="대상 그룹 선택"
                name="group_id"
                value={formData.group_id || ""}
                onChange={onChange}
                options={groups}
                disabled={isLoading}
                placeholder="대상 그룹을 선택하세요"
            />
            
            {users.length > 0 && (
                <div className="pt-2">
                    <label className="block text-xs font-semibold text-gray-500 mb-2 ml-1">참여자 선택 (다중 선택)</label>
                    <div className="flex flex-wrap gap-2">
                        {users.map(u => (
                            <label key={u.id} className={`flex items-center gap-2 px-3 py-2 rounded-md border text-sm cursor-pointer transition-colors ${
                                (formData.participant_ids || []).includes(u.id) 
                                ? "border-brand-green bg-green-50 text-brand-green font-medium" 
                                : "border-gray-200 bg-white hover:bg-gray-50 text-gray-600"
                            }`}>
                                <input 
                                    type="checkbox" 
                                    className="hidden"
                                    checked={(formData.participant_ids || []).includes(u.id)}
                                    onChange={() => handleUserToggle(u.id)}
                                    disabled={isLoading}
                                />
                                {u.username}
                            </label>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
