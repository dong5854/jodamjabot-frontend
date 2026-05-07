import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

const WRAPPER_CLASS =
    "relative rounded-xl bg-gradient-to-br from-brand-green via-[#10B981] to-brand-yellow p-[2px] shadow-sm";

export function BoardCardSkeleton() {
    return (
        <div className={WRAPPER_CLASS} aria-hidden="true">
            <Card className="overflow-hidden border-0 h-full w-full rounded-[10px] bg-white flex flex-col">
                <CardHeader className="bg-gray-50/50 pb-4 border-b border-gray-100">
                    <div className="flex items-center gap-2">
                        <Skeleton className="h-5 w-12 rounded-md" />
                        <Skeleton className="h-3 w-20 rounded" />
                    </div>
                    <Skeleton className="mt-3 h-5 w-3/4 rounded" />
                    <Skeleton className="mt-2 h-3 w-24 rounded" />
                </CardHeader>
                <CardContent className="pt-4 pb-6 space-y-3">
                    <Skeleton className="h-3 w-full rounded" />
                    <Skeleton className="h-3 w-11/12 rounded" />
                    <Skeleton className="h-3 w-5/6 rounded" />
                    <div className="mt-6 space-y-2.5">
                        <Skeleton className="h-10 w-full rounded-lg" />
                        <Skeleton className="h-10 w-full rounded-lg" />
                        <Skeleton className="h-10 w-full rounded-lg" />
                    </div>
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
