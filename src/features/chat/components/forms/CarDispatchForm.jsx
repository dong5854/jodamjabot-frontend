import { useState, useEffect } from "react";
import { FormSelect } from "@/components/common/FormControls";
import { apiClient } from "@/lib/apiClient";

export const carDispatchConfig = {
    greeting: "차량배차 매칭을 시작할게요! 배차 대상 행사를 선택해주세요. 해당 행사의 참여 인원에게 '운전자', '탑승자', '선택안함' 역할 투표가 발송됩니다.",
    getSummary: (formData) => {
        const parts = [];
        if (formData.event_name) parts.push(`- 대상 행사: ${formData.event_name}`);
        return parts.length > 0 ? parts.join('\n') : '입력 내용 없음';
    }
};

export function CarDispatchForm({ formData = {}, onChange, isLoading }) {
    const [events, setEvents] = useState([]);
    
    // 마운트 시 행사 목록 로드 (NOTICE_SENT, CARPOOL_VOTING)
    useEffect(() => {
        const statuses = ['NOTICE_SENT', 'CARPOOL_VOTING'];
        const query = statuses.map(s => `status=${s}`).join('&');
        apiClient.get(`/api/v1/events?${query}`).then(res => res.json()).then(result => {
            if (result.data && result.data.items) {
                const options = result.data.items.map(e => ({ 
                    value: e.id.toString(), 
                    label: e.status_code === 'CARPOOL_VOTING' ? `${e.event_name} (배차 진행 중)` : e.event_name,
                    status: e.status_code
                }));
                setEvents(options);
            }
        }).catch(err => console.error("행사 리스트 로드 실패:", err));
    }, []);

    // 선택된 행사가 바뀔 때 event_name 및 event_status 업데이트
    useEffect(() => {
        if (!formData?.event_id) return;
        
        const selectedEvent = events.find(e => e.value === formData.event_id);
        if (selectedEvent) {
            if (selectedEvent.label !== formData.event_name) {
                onChange({ target: { name: "event_name", value: selectedEvent.label }});
            }
            if (selectedEvent.status !== formData.event_status) {
                onChange({ target: { name: "event_status", value: selectedEvent.status }});
            }
        }
    }, [formData?.event_id, events, formData?.event_name, formData?.event_status, onChange]);

    return (
        <div className="space-y-4">
            <FormSelect 
                label="대상 행사 선택"
                name="event_id"
                value={formData.event_id || ""}
                onChange={onChange}
                options={events}
                disabled={isLoading}
                placeholder="행사를 선택해 주세요"
            />
        </div>
    );
}
