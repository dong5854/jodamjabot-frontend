export const getMockNoticeContents = (payload) => ({
    polite_content: `안녕하세요, 팀원 여러분.\n이번 [${payload.category || "회식"}] 일정은 ${new Date(payload.confirmed_date).toLocaleString()}에 '${payload.location || "미정"}'에서 진행될 예정입니다.\n참석 인원은 총 ${payload.participant_count || 0}명입니다. 바쁘시겠지만 참석 부탁드립니다. 감사합니다.`,
    cheerful_content: `짜잔! 🎉 다들 기다리셨죠?\n우리 팀 [${payload.category || "회식"}] 날짜가 드디어 정해졌어요! 🥳\n일시: ${new Date(payload.confirmed_date).toLocaleString()}\n장소: ${payload.location || "미정"} (두근두근)\n총 ${payload.participant_count || 0}명이 함께합니다! 신나게 놀아봐요! ✨`,
    funny_content: `⚠️ [긴급] 회식 경보 발령 ⚠️\n다들 도망치지 마세요! [${payload.category || "회식"}]이(가) 확정되었습니다.\n언제? ${new Date(payload.confirmed_date).toLocaleString()}!\n어디서? '${payload.location || "미정"}'에서!\n참석자 ${payload.participant_count || 0}명 전원 집합! 안 오면 삐집니다. 😑`
});
