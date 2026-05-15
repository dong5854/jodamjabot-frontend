import { useState, useCallback } from "react";
import { snackService } from "../services/snackService";

/**
 * 간식(option) 테마 — 채팅 입력 + discover / 목록 / 찜 API
 * @param {string} greeting
 */
export function useSnackChat(greeting) {
    const [messages, setMessages] = useState([{ role: "assistant", content: greeting }]);
    const [isLoading, setIsLoading] = useState(false);

    const appendUser = useCallback((content) => {
        setMessages((prev) => [...prev, { role: "user", content }]);
    }, []);

    const appendAssistantError = useCallback((message) => {
        setMessages((prev) => [...prev, { role: "assistant", content: message }]);
    }, []);

    const sendMessage = useCallback(
        async (text) => {
            const trimmed = text?.trim();
            if (!trimmed || isLoading) return;

            appendUser(trimmed);
            setIsLoading(true);

            try {
                const result = await snackService.discover(trimmed);
                if (result.variant === "snack_discover") {
                    setMessages((prev) => [
                        ...prev,
                        {
                            role: "assistant",
                            variant: "snack_discover",
                            listType: result.listType,
                            title: result.title,
                            subtitle: result.subtitle,
                            items: result.items,
                        },
                    ]);
                } else {
                    setMessages((prev) => [...prev, { role: "assistant", content: result.content }]);
                }
            } catch (error) {
                console.error("snack discover error:", error);
                appendAssistantError(
                    error instanceof Error && error.message
                        ? error.message
                        : "간식 추천 중 오류가 발생했습니다. 다시 시도해 주세요."
                );
            } finally {
                setIsLoading(false);
            }
        },
        [isLoading, appendUser, appendAssistantError]
    );

    const toggleBookmark = useCallback(async (messageIndex, snackId, isBookmarked) => {
        const next = !isBookmarked;
        try {
            const updated = await snackService.updateBookmark(snackId, next);
            setMessages((prev) =>
                prev.map((msg, i) => {
                    if (i !== messageIndex || msg.variant !== "snack_discover") return msg;
                    let items = msg.items.map((item) =>
                        item.id === snackId
                            ? { ...item, is_bookmarked: updated.is_bookmarked }
                            : item
                    );
                    if (msg.listType === "bookmarked") {
                        items = items.filter((item) => item.is_bookmarked);
                    }
                    return { ...msg, items };
                })
            );
        } catch (error) {
            console.error("snack bookmark error:", error);
        }
    }, []);

    const showAllSnacks = useCallback(async () => {
        if (isLoading) return;
        appendUser("전체 과자 목록 보기");
        setIsLoading(true);
        try {
            const items = await snackService.listAll();
            if (items.length === 0) {
                appendAssistantError("저장된 과자가 없습니다.");
                return;
            }
            setMessages((prev) => [
                ...prev,
                {
                    role: "assistant",
                    variant: "snack_all_list",
                    items,
                },
            ]);
        } catch (error) {
            console.error("snack list all error:", error);
            appendAssistantError(
                error instanceof Error && error.message
                    ? error.message
                    : "전체 목록을 불러오지 못했습니다."
            );
        } finally {
            setIsLoading(false);
        }
    }, [isLoading, appendUser, appendAssistantError]);

    const showBookmarkedSnacks = useCallback(async () => {
        if (isLoading) return;
        appendUser("찜한 과자 목록 보기");
        setIsLoading(true);
        try {
            const items = await snackService.listBookmarked();
            if (items.length === 0) {
                appendAssistantError("찜한 과자가 없습니다.");
                return;
            }
            setMessages((prev) => [
                ...prev,
                {
                    role: "assistant",
                    variant: "snack_discover",
                    listType: "bookmarked",
                    title: `찜한 과자 ${items.length}가지`,
                    subtitle: "찜을 해제하려면 찜됨 버튼을 다시 눌러 주세요.",
                    items,
                },
            ]);
        } catch (error) {
            console.error("snack bookmarked list error:", error);
            appendAssistantError(
                error instanceof Error && error.message
                    ? error.message
                    : "찜 목록을 불러오지 못했습니다."
            );
        } finally {
            setIsLoading(false);
        }
    }, [isLoading, appendUser, appendAssistantError]);

    const showRecentSnacks = useCallback(async () => {
        if (isLoading) return;
        appendUser("최근 저장 과자 목록 보기");
        setIsLoading(true);
        try {
            const items = await snackService.listRecent();
            if (items.length === 0) {
                appendAssistantError("최근 저장된 과자가 없습니다.");
                return;
            }
            setMessages((prev) => [
                ...prev,
                {
                    role: "assistant",
                    variant: "snack_discover",
                    listType: "recent",
                    title: `최근 저장 과자 ${items.length}가지`,
                    subtitle: "최신 저장 순으로 최대 5건까지 표시됩니다.",
                    items,
                },
            ]);
        } catch (error) {
            console.error("snack recent list error:", error);
            appendAssistantError(
                error instanceof Error && error.message
                    ? error.message
                    : "최근 목록을 불러오지 못했습니다."
            );
        } finally {
            setIsLoading(false);
        }
    }, [isLoading, appendUser, appendAssistantError]);

    const deleteNonBookmarkedSnacks = useCallback(async () => {
        if (isLoading) return;
        const confirmed = window.confirm(
            "찜하지 않은 저장 목록을 모두 삭제할까요?\n찜한 과자는 유지됩니다."
        );
        if (!confirmed) return;

        appendUser("찜 제외 저장 목록 삭제");
        setIsLoading(true);
        try {
            const result = await snackService.deleteNonBookmarked();
            const count = result?.deleted_count ?? 0;
            setMessages((prev) => [
                ...prev,
                {
                    role: "assistant",
                    content:
                        count > 0
                            ? `찜하지 않은 과자 ${count}건을 삭제했습니다. 찜한 목록은 그대로 유지됩니다.`
                            : "삭제할 항목이 없습니다. (찜하지 않은 저장 과자가 없음)",
                },
            ]);
        } catch (error) {
            console.error("snack delete non-bookmarked error:", error);
            appendAssistantError(
                error instanceof Error && error.message
                    ? error.message
                    : "저장 목록 삭제에 실패했습니다."
            );
        } finally {
            setIsLoading(false);
        }
    }, [isLoading, appendUser, appendAssistantError]);

    return {
        messages,
        isLoading,
        sendMessage,
        toggleBookmark,
        showAllSnacks,
        showBookmarkedSnacks,
        showRecentSnacks,
        deleteNonBookmarkedSnacks,
    };
};
