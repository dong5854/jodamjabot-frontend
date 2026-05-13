"use client";

import { Terminal } from "lucide-react";
import { cn } from "@/lib/utils";
import { STAGE_MAP } from "@/context/EventContext";

/**
 * 워크플로우 상태를 모니터링하기 위한 디버그 컴포넌트
 * (디자인 개선 사항은 유지하되, 상태 라벨링 로직은 프론트엔드 관리 방식으로 원복되었습니다.)
 * 
 * @param {object} props
 * @param {string|number} props.eventId - 이벤트 ID
 * @param {string} props.threadId - LangGraph Thread ID
 * @param {string} props.status - 현재 워크플로우 상태 코드 (예: DATE_SUGGESTING, DATE_VOTING)
 * @param {string} [props.nextNode] - 실제 다음 진행될 노드 명칭
 * @param {object} [props.stageInfo] - (선택) 외부에서 전달하는 커스텀 상태 정보
 */
export function WorkflowDebugMonitor({ 
  eventId, 
  threadId, 
  status, 
  nextNode,
  stageInfo: propsStageInfo
}) {
  // 로컬 STAGE_MAP 기반으로 정보 매핑 (전달받은 props가 없으면 자동 계산)
  const stageInfo = propsStageInfo || STAGE_MAP[status] || STAGE_MAP.PENDING;
  
  return (
    <div className="mb-6 p-4 bg-gray-900/5 border border-gray-900/10 rounded-2xl overflow-hidden relative group">
      <div className="flex items-center justify-between mb-2">
        <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest flex items-center gap-1.5">
          <Terminal className="w-3 h-3" />
          Workflow Debug Monitor
        </span>
        <span className={cn("px-1.5 py-0.5 rounded text-[9px] font-bold uppercase transition-colors duration-500", stageInfo.color)}>
          {stageInfo.label}
        </span>
      </div>
      <div className="grid grid-cols-2 gap-x-4 gap-y-2">
        <div className="space-y-0.5">
          <p className="text-[9px] text-gray-400 font-bold uppercase">Event ID</p>
          <p className="text-xs font-mono text-gray-700">{eventId || "-"}</p>
        </div>
        <div className="space-y-0.5">
          <p className="text-[9px] text-gray-400 font-bold uppercase">Thread ID</p>
          <p className="text-xs font-mono text-gray-700 truncate" title={threadId}>
            {threadId || "-"}
          </p>
        </div>
        <div className="space-y-0.5">
          <p className="text-[9px] text-gray-400 font-bold uppercase">Status</p>
          <p className="text-xs font-bold text-brand-green">{status || "PENDING"}</p>
        </div>
        <div className="space-y-0.5">
          <p className="text-[9px] text-gray-400 font-bold uppercase">Next Node</p>
          <p className="text-xs font-bold text-orange-500">{nextNode || "-"}</p>
        </div>
      </div>
      {/* Animated Glow Effect */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-brand-green/5 rounded-full blur-2xl group-hover:bg-brand-green/10 transition-colors" />
    </div>
  );
}
