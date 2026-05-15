"use client";

import { useCallback, useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { cn } from "@/lib/utils";
import { snackService } from "../../services/snackService";
import { SnackDiscoverCard } from "./SnackDiscoverResult";

/**
 * 전체 과자 id / 이름 목록 — 클릭 시 같은 항목 아래 상세 열기/접기
 * @param {{
 *   items: Array<{ id: number, snack_name: string }>,
 *   disabled?: boolean,
 * }} props
 */
export function SnackAllList({ items, disabled }) {
    const [expandedIds, setExpandedIds] = useState(() => new Set());
    const [detailsById, setDetailsById] = useState({});
    const [loadingIds, setLoadingIds] = useState(() => new Set());
    const [errorById, setErrorById] = useState({});

    const toggleExpand = useCallback(
        async (item) => {
            if (disabled) return;

            let isCollapsing = false;
            setExpandedIds((prev) => {
                if (prev.has(item.id)) {
                    isCollapsing = true;
                    const next = new Set(prev);
                    next.delete(item.id);
                    return next;
                }
                return new Set(prev).add(item.id);
            });

            if (isCollapsing) return;

            setErrorById((prev) => {
                const next = { ...prev };
                delete next[item.id];
                return next;
            });

            if (detailsById[item.id]) return;

            setLoadingIds((prev) => new Set(prev).add(item.id));
            try {
                const detail = await snackService.getById(item.id);
                setDetailsById((prev) => ({ ...prev, [item.id]: detail }));
            } catch (error) {
                console.error("snack get by id error:", error);
                setErrorById((prev) => ({
                    ...prev,
                    [item.id]:
                        error instanceof Error && error.message
                            ? error.message
                            : "과자 정보를 불러오지 못했습니다.",
                }));
            } finally {
                setLoadingIds((prev) => {
                    const next = new Set(prev);
                    next.delete(item.id);
                    return next;
                });
            }
        },
        [disabled, detailsById]
    );

    const handleToggleBookmark = useCallback(async (snackId, isBookmarked) => {
        const next = !isBookmarked;
        try {
            const updated = await snackService.updateBookmark(snackId, next);
            setDetailsById((prev) => {
                const current = prev[snackId];
                if (!current) return prev;
                return {
                    ...prev,
                    [snackId]: { ...current, is_bookmarked: updated.is_bookmarked },
                };
            });
        } catch (error) {
            console.error("snack bookmark error:", error);
        }
    }, []);

    if (!items?.length) {
        return <p className="text-gray-700 text-[15px]">등록된 과자가 없습니다.</p>;
    }

    return (
        <div className="w-full space-y-3 pt-0.5">
            <div>
                <p className="text-gray-900 font-semibold text-[15px] md:text-base">
                    전체 과자 <span className="text-brand-green">{items.length}건</span>
                </p>
                <p className="text-gray-500 text-sm mt-1">
                    항목을 눌러 상세를 펼치거나 접을 수 있어요. 여러 개를 동시에 열 수 있습니다.
                </p>
            </div>

            <ul className="rounded-lg border border-gray-200 bg-white divide-y divide-gray-100 overflow-hidden">
                {items.map((item) => {
                    const isExpanded = expandedIds.has(item.id);
                    const isLoadingDetail = loadingIds.has(item.id);
                    const detail = detailsById[item.id];
                    const loadError = errorById[item.id];

                    return (
                        <li key={item.id}>
                            <button
                                type="button"
                                disabled={disabled}
                                onClick={() => toggleExpand(item)}
                                aria-expanded={isExpanded}
                                className={cn(
                                    "w-full text-left px-4 py-3 text-sm transition-colors",
                                    "flex gap-3 items-center",
                                    "disabled:opacity-50 disabled:cursor-not-allowed",
                                    isExpanded
                                        ? "bg-green-50/80"
                                        : "hover:bg-green-50/60"
                                )}
                            >
                                <span className="shrink-0 text-brand-green font-semibold tabular-nums w-6">
                                    {item.id}
                                </span>
                                <span className="text-gray-800 font-medium flex-1 min-w-0">
                                    {item.snack_name}
                                </span>
                                {isLoadingDetail ? (
                                    <span className="shrink-0 text-xs text-gray-400">불러오는 중…</span>
                                ) : isExpanded ? (
                                    <ChevronUp className="w-4 h-4 shrink-0 text-gray-400" />
                                ) : (
                                    <ChevronDown className="w-4 h-4 shrink-0 text-gray-400" />
                                )}
                            </button>

                            {isExpanded && (
                                <div className="px-3 pb-3 bg-green-50/30 border-t border-gray-100">
                                    {isLoadingDetail && (
                                        <div className="flex items-center justify-center gap-1.5 py-8">
                                            <div className="w-2 h-2 bg-brand-green rounded-full animate-bounce" />
                                            <div
                                                className="w-2 h-2 bg-brand-green rounded-full animate-bounce"
                                                style={{ animationDelay: "0.15s" }}
                                            />
                                            <div
                                                className="w-2 h-2 bg-brand-yellow rounded-full animate-bounce"
                                                style={{ animationDelay: "0.3s" }}
                                            />
                                        </div>
                                    )}
                                    {!isLoadingDetail && loadError && (
                                        <p className="text-sm text-red-600 py-4 px-1">{loadError}</p>
                                    )}
                                    {!isLoadingDetail && detail && (
                                        <SnackDiscoverCard
                                            item={detail}
                                            index={0}
                                            showIndex={false}
                                            onToggleBookmark={handleToggleBookmark}
                                        />
                                    )}
                                </div>
                            )}
                        </li>
                    );
                })}
            </ul>
        </div>
    );
}
