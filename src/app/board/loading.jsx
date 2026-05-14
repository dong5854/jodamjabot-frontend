import { Loader2 } from "lucide-react";

export default function BoardLoading() {
    return (
        <main className="w-full max-w-2xl mx-auto px-4 py-32 flex flex-col items-center justify-center gap-4">
            <Loader2 className="w-10 h-10 animate-spin text-brand-green" />
            <p className="text-sm font-bold text-gray-500 animate-pulse">게시판을 불러오는 중입니다...</p>
        </main>
    );
}
