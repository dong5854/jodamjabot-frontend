import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { cn } from "@/lib/utils";

const WRAPPER_CLASS =
    "relative rounded-xl bg-gradient-to-br from-brand-green via-[#10B981] to-brand-yellow p-[2px] shadow-sm";

/**
 * 회색 베이스 + 흰색 그라디언트 sweep 으로 강조된 스켈레톤 막대.
 * 기본 ``animate-pulse`` 보다 시각 자극이 강해 로딩 인지가 빠르다.
 */
function ShimmerBar({ className }) {
    return (
        <span
            className={cn(
                "relative block overflow-hidden rounded bg-gray-200",
                className,
            )}
        >
            <span className="absolute inset-0 -translate-x-full animate-shimmer bg-gradient-to-r from-transparent via-white/70 to-transparent" />
        </span>
    );
}

export function BoardCardSkeleton() {
    return (
        <div className={WRAPPER_CLASS} aria-hidden="true">
            <Card className="overflow-hidden border-0 h-full w-full rounded-[10px] bg-white flex flex-col">
                <CardHeader className="bg-gray-50/50 pb-4 border-b border-gray-100">
                    <div className="flex items-center gap-2">
                        <ShimmerBar className="h-5 w-12 rounded-md" />
                        <ShimmerBar className="h-3 w-20" />
                    </div>
                    <ShimmerBar className="mt-3 h-5 w-3/4" />
                    <ShimmerBar className="mt-2 h-3 w-24" />
                </CardHeader>
                <CardContent className="pt-4 pb-6 space-y-2.5">
                    <ShimmerBar className="h-3 w-full" />
                    <ShimmerBar className="h-3 w-11/12" />
                    <ShimmerBar className="h-3 w-4/5" />
                </CardContent>
            </Card>
        </div>
    );
}

export function BoardCardSkeletonList({ count = 3 }) {
    return (
        <div className="space-y-6">
            {Array.from({ length: count }).map((_, i) => (
                <BoardCardSkeleton key={i} />
            ))}
        </div>
    );
}
