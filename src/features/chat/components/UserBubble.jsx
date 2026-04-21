import React from "react";
import { cn } from "@/lib/utils";

/**
 * 사용자 메시지용 말풍선 컴포넌트
 * @param {Object} props
 * @param {string} [props.className] - 추가 클래스
 * @param {React.ElementType} [props.as="div"] - 렌더링할 태그
 * @param {React.ReactNode} [props.children] - 내용
 * @param {React.Ref<HTMLElement>} ref - 전달할 ref
 * @returns {JSX.Element}
 */
export const UserBubble = React.forwardRef(({ className, as: Component = "div", ...props }, ref) => {
    return (
        <Component
            ref={ref}
            className={cn(
                "rounded-2xl rounded-tr-sm px-3 py-2 text-[13.5px] md:text-sm leading-relaxed shadow-sm bg-gray-100 text-gray-800",
                className
            )}
            {...props}
        />
    );
});
UserBubble.displayName = "UserBubble";
