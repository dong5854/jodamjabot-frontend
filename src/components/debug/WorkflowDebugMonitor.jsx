"use client";

import { Terminal } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * 워크플로우 상태를 모니터링하기 위한 디버그 컴포넌트
 * 
 * @param {object} props
 * @param {string|number} props.eventId - 이벤트 ID
 * @param {string} props.threadId - LangGraph Thread ID
 * @param {string} props.status - 현재 워크플로우 상태 코드
 * @param {string} props.nextNode - 다음 진행될 노드 명칭
 * @param {object} props.stageInfo - (선택) 상태 표시용 라벨 및 컬러 정보 { label, color }
 */
export function WorkflowDebugMonitor({ 
  eventId, 
  threadId, 
  status, 
  nextNode, 
  stageInfo = null 
}) {
  return (
    <div className="mb-6 p-4 bg-gray-900/5 border border-gray-900/10 rounded-2xl overflow-hidden relative group">
      <div className="flex items-center justify-between mb-2">
        <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest flex items-center gap-1.5">
          <Terminal className="w-3 h-3" />
          Workflow Debug Monitor
        </span>
        {stageInfo && (
          <span className={cn("px-1.5 py-0.5 rounded text-[9px] font-bold transition-colors duration-500", stageInfo.color)}>
            {stageInfo.label}
          </span>
        )}
      </div>
      <div className="grid grid-cols-2 gap-x-4 gap-y-2">
        <div className="space-y-0.5">
          <p className="text-[9px] text-gray-400 font-bold uppercase">Event ID</p>
          <p className="text-xs font-mono text-gray-700">{eventId || "-"}</p>
        </div>
        <div className="space-y-0.5">
          <p className="text-[9px] text-gray-400 font-bold uppercase">Thread ID</p>
          <p className="text-xs font-mono text-gray-700 truncate">{threadId || "-"}</p>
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
