import { redirect } from "next/navigation";

/**
 * 루트 경로 진입 시 메인 채팅 화면으로 이동.
 * 미인증 유저는 proxy.js 에서 먼저 /login 으로 리다이렉트되므로
 * 여기까지 도달한 경우는 인증된 상태로 간주한다.
 */
export default function Home() {
  redirect("/chat");
}
