import { cn } from "@/lib/utils";
import { useRef, useEffect } from "react";

export function ChatInput({ className, placeholder = "메시지를 입력하세요...", onEnter, ...props }) {
    const textareaRef = useRef(null);

    const handleKeyDown = (e) => {
        // 한글(IME) 입력 중 엔터를 쳤을 때 글자가 잘리거나 두 번 전송되는 현상 방지
        if (e.nativeEvent.isComposing) return;

        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault(); // 기본 줄바꿈 방지
            const val = e.target.value.trim();
            if (val !== "") {
                if (onEnter) onEnter(val);
                e.target.value = ""; // 내용 비우기
                e.target.style.height = "auto"; // 높이 초기화
            }
        }
        if (props.onKeyDown) props.onKeyDown(e);
    };

    const handleInput = (e) => {
        const target = e.target;
        target.style.height = "auto";
        target.style.height = `${target.scrollHeight}px`;
        if (props.onInput) props.onInput(e);
    };

    useEffect(() => {
        if (textareaRef.current) {
            textareaRef.current.style.height = "auto";
            textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
        }
    }, []);

    return (
        <div className={cn("relative p-[1px] rounded-3xl bg-gradient-to-r from-brand-green to-brand-yellow", className)}>
            <textarea
                ref={textareaRef}
                placeholder={placeholder}
                onKeyDown={handleKeyDown}
                onInput={handleInput}
                rows={1}
                className="w-full py-4 pl-6 pr-10 text-gray-700 bg-white border-0 rounded-[23px] focus:outline-none focus:ring-0 resize-none overflow-y-auto block min-h-[56px] max-h-[120px] leading-normal chat-scrollbar"
                {...props}
            />
        </div>
    );
}
