import { BoardView } from "@/features/board/components/BoardView";
import { AdminToggle } from "@/features/board/components/AdminToggle";
import { BoardCreateActions } from "@/features/board/components/BoardCreateActions";

export default function BoardPage() {
    return (
        <main className="w-full max-w-2xl mx-auto px-4 py-8">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
                <BoardCreateActions />
                <AdminToggle />
            </div>
            <BoardView />
        </main>
    );
}
