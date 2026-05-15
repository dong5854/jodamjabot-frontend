import { Clock, Heart, List, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * 간식 채팅 입력란 우측 액션 버튼 (1줄)
 */
export function SnackActionToolbar({
    onShowAll,
    onShowRecent,
    onShowBookmarked,
    onDeleteNonBookmarked,
    disabled,
    className,
}) {
    return (
        <div
            className={cn(
                "flex flex-nowrap items-end gap-1.5 sm:gap-2 shrink-0",
                className
            )}
        >
            <ToolbarButton label="전체 목록" icon={List} onClick={onShowAll} disabled={disabled} />
            <ToolbarButton
                label="최근 목록"
                icon={Clock}
                onClick={onShowRecent}
                disabled={disabled}
            />
            <ToolbarButton
                label="찜 목록"
                icon={Heart}
                onClick={onShowBookmarked}
                disabled={disabled}
            />
            <ToolbarButton
                label="목록 삭제"
                icon={Trash2}
                onClick={onDeleteNonBookmarked}
                disabled={disabled}
                variant="danger"
            />
        </div>
    );
}

function ToolbarButton({ label, icon: Icon, onClick, disabled, variant = "default" }) {
    const isDanger = variant === "danger";
    return (
        <button
            type="button"
            onClick={onClick}
            disabled={disabled}
            className={cn(
                "flex flex-col items-center justify-center gap-1 min-h-[56px] w-[72px] sm:w-[76px] px-2 rounded-lg",
                "text-xs font-semibold border shadow-sm transition-colors",
                "disabled:opacity-50 disabled:cursor-not-allowed",
                isDanger
                    ? "text-red-700 bg-white border-red-200 hover:border-red-400 hover:bg-red-50 disabled:hover:border-red-200 disabled:hover:bg-white disabled:hover:text-red-700"
                    : "text-gray-700 bg-white border-gray-200 hover:border-brand-green/50 hover:text-brand-green hover:bg-green-50/40 disabled:hover:border-gray-200 disabled:hover:text-gray-700 disabled:hover:bg-white"
            )}
        >
            <Icon className="w-4 h-4 shrink-0" />
            <span className="leading-tight text-center whitespace-nowrap">{label}</span>
        </button>
    );
}
