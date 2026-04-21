import { Bot } from "lucide-react";

/**
 * 조담이 봇의 아바타를 표시하는 공통 컴포넌트
 * @returns {JSX.Element}
 */
export function BotAvatar() {
    return (
        <div className="w-8 h-8 rounded-full bg-gradient-to-r from-brand-green to-brand-yellow flex items-center justify-center flex-shrink-0 mt-0.5 shadow-sm">
            <Bot className="w-5 h-5 text-white" />
        </div>
    );
}
