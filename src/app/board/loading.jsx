import { BoardCardSkeletonList } from "@/features/board/components/BoardCardSkeleton";
import { Skeleton } from "@/components/ui/skeleton";

export default function BoardLoading() {
    return (
        <main className="w-full max-w-2xl mx-auto px-4 py-8">
            <div className="flex justify-end mb-6">
                <Skeleton className="h-9 w-28 rounded-md" />
            </div>
            <BoardCardSkeletonList count={3} />
        </main>
    );
}
