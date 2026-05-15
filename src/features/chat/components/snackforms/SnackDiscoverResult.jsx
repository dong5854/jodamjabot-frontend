"use client";

import { useState } from "react";
import { ExternalLink, Heart } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatSnackPrice } from "../../services/snackService";

/**
 * @param {{
 *   items: Array<{ id: number, snack_name: string, is_bookmarked?: boolean, display?: Record<string, unknown> }>,
 *   title?: string,
 *   subtitle?: string,
 *   onToggleBookmark?: (snackId: number, isBookmarked: boolean) => void | Promise<void>,
 * }} props
 */
export function SnackDiscoverResult({ items, title, subtitle, onToggleBookmark }) {
    if (!items?.length) {
        return (
            <p className="text-gray-700 text-[15px] leading-relaxed">
                표시할 간식 정보가 없습니다.
            </p>
        );
    }

    const headerTitle =
        title ?? `최근 트렌드 간식 ${items.length}가지를 찾았어요!`;
    const headerSubtitle = subtitle ?? "아래 항목을 참고해 보세요.";

    return (
        <div className="w-full space-y-4 pt-0.5">
            <div className="mb-1">
                <p className="text-gray-900 font-semibold text-[15px] md:text-base">{headerTitle}</p>
                <p className="text-gray-500 text-sm mt-1">{headerSubtitle}</p>
            </div>

            {items.map((item, index) => (
                <SnackDiscoverCard
                    key={item.id ?? `${item.snack_name}-${index}`}
                    item={item}
                    index={index}
                    onToggleBookmark={onToggleBookmark}
                />
            ))}
        </div>
    );
}

export function SnackDiscoverCard({ item, index, onToggleBookmark, showIndex = true }) {
    const d = item.display ?? {};
    const priceLabel = formatSnackPrice(d.price);
    const positives = d.review_positive ?? [];
    const negatives = d.review_negative ?? [];
    const purchaseTitle = d.naver_title || "네이버 쇼핑에서 보기";
    const purchaseHref = d.purchase_link;
    const isBookmarked = Boolean(item.is_bookmarked);
    const [isSaving, setIsSaving] = useState(false);

    const handleBookmark = async () => {
        if (!item.id || !onToggleBookmark || isSaving) return;
        setIsSaving(true);
        try {
            await onToggleBookmark(item.id, isBookmarked);
        } finally {
            setIsSaving(false);
        }
    };

    const metaRows = [
        d.is_individually_packed != null && {
            label: "낱개 포장",
            value: d.is_individually_packed ? "가능" : "불명/불가",
        },
        priceLabel && { label: "가격", value: priceLabel },
        d.mall_name && { label: "판매처", value: d.mall_name },
        d.brand && { label: "브랜드", value: d.brand },
        d.maker && { label: "제조사", value: d.maker },
    ].filter(Boolean);

    return (
        <article className="rounded-lg border border-gray-200 bg-white shadow-sm overflow-hidden">
            <header className="px-4 py-3 bg-gradient-to-r from-brand-green/10 to-brand-yellow/10 border-b border-gray-100">
                <div className="flex items-start justify-between gap-3">
                    <h3 className="text-base font-bold text-gray-900 min-w-0 flex-1">
                        {showIndex && (
                            <span className="text-brand-green mr-1.5">{index + 1}.</span>
                        )}
                        {item.snack_name}
                    </h3>
                    <button
                        type="button"
                        onClick={handleBookmark}
                        disabled={isSaving || !item.id}
                        aria-pressed={isBookmarked}
                        aria-label={isBookmarked ? "찜 해제" : "찜하기"}
                        className={cn(
                            "shrink-0 inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors",
                            "disabled:opacity-50 disabled:cursor-not-allowed",
                            isBookmarked
                                ? "bg-brand-yellow/30 text-amber-800 border border-brand-yellow/60 hover:bg-brand-yellow/40"
                                : "bg-white/80 text-gray-600 border border-gray-200 hover:border-brand-green/40 hover:text-brand-green"
                        )}
                    >
                        <Heart
                            className={cn(
                                "w-3.5 h-3.5",
                                isBookmarked ? "fill-amber-500 text-amber-500" : "text-current"
                            )}
                        />
                        {isBookmarked ? "찜됨" : "찜"}
                    </button>
                </div>
            </header>

            <div className="px-4 py-4 space-y-4">
                {d.trend_summary && (
                    <section>
                        <h4 className="text-xs font-bold uppercase tracking-wide text-brand-green mb-1.5">
                            트렌드
                        </h4>
                        <p className="text-gray-700 text-[15px] leading-relaxed whitespace-pre-wrap">
                            {d.trend_summary}
                        </p>
                    </section>
                )}

                {metaRows.length > 0 && (
                    <section>
                        <h4 className="text-xs font-bold uppercase tracking-wide text-brand-green mb-2">
                            상품 정보
                        </h4>
                        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2">
                            {metaRows.map((row) => (
                                <div key={row.label} className="flex gap-2 text-sm">
                                    <dt className="shrink-0 w-20 text-gray-500 font-medium">{row.label}</dt>
                                    <dd className="text-gray-800">{row.value}</dd>
                                </div>
                            ))}
                        </dl>
                    </section>
                )}

                {positives.length > 0 && (
                    <ReviewSection title="긍정 리뷰" items={positives} tone="positive" />
                )}
                {negatives.length > 0 && (
                    <ReviewSection title="부정 리뷰" items={negatives} tone="negative" />
                )}

                {purchaseHref && (
                    <section className="pt-1">
                        <a
                            href={purchaseHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 px-4 py-2.5 bg-brand-green text-white text-sm font-medium rounded-lg hover:bg-brand-green/90 transition-colors shadow-sm"
                        >
                            {purchaseTitle}
                            <ExternalLink className="w-4 h-4 shrink-0" />
                        </a>
                    </section>
                )}
            </div>
        </article>
    );
}

function ReviewSection({ title, items, tone }) {
    const isPositive = tone === "positive";
    return (
        <section>
            <h4
                className={`text-xs font-bold uppercase tracking-wide mb-2 ${
                    isPositive ? "text-brand-green" : "text-amber-700"
                }`}
            >
                {title}
            </h4>
            <ul
                className={`space-y-1.5 text-sm leading-relaxed pl-4 list-disc ${
                    isPositive ? "marker:text-brand-green text-gray-700" : "marker:text-amber-600 text-gray-600"
                }`}
            >
                {items.map((text, i) => (
                    <li key={i}>{text}</li>
                ))}
            </ul>
        </section>
    );
}
