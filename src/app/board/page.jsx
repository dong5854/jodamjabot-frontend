import { BoardView } from "@/features/board/components/BoardView";
import { AdminToggle } from "@/features/board/components/AdminToggle";

export default function BoardPage() {
    return (
        <main className="w-full max-w-2xl mx-auto px-4 py-8">
            <div className="flex justify-end mb-6">
                <AdminToggle />
            </div>
            <BoardView />
        </main>
    );
}
