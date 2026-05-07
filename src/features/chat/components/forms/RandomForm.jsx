import { useState, useEffect } from "react";
import { FormTextarea, FormSelect } from "@/components/common/FormControls";
import { apiClient } from "@/lib/apiClient";

export const randomConfig = {
    greeting: "사다리타기 게임을 세팅해 드릴게요! 참여할 그룹과 명단을 고르고, '당첨'될 항목들만 쉼표로 나열해주세요. (나머지 인원은 자동으로 '꽝' 처리됩니다)",
    getSummary: (formData) => {
        const parts = [];
        if (formData.group_name) parts.push(`- 선택된 그룹: ${formData.group_name}`);
        if (formData.participant_ids) parts.push(`- 참여 인원: ${formData.participant_ids.length}명`);
        if (formData.prizes) parts.push(`- 당첨 항목 설정: ${formData.prizes}`);
        return parts.length > 0 ? parts.join('\n') : '입력 내용 없음';
    }
};

export function RandomForm({ formData, onChange, isLoading }) {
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
                사다리타기 방 만들기
            </h3>

            <FormSelect 
                label="그룹 선택"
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

            <FormTextarea 
                label={`당첨 항목 입력 (남은 ${(formData.participant_ids || []).length - (formData.prizes?.split(',').filter(p => p.trim()).length || 0)}명은 자동으로 '꽝' 처리됩니다)`}
                name="prizes"
                value={formData.prizes || ""}
                onChange={onChange}
                disabled={isLoading}
                placeholder="예: 간식 쏘기, 카페 쏘기"
            />
        </div>
    );
}
