import localFont from "next/font/local";
import { cookies } from "next/headers";
import "@/app/globals.css";
import { Header } from "@/components/Header";
import { UserProvider } from "@/context/UserContext";
import { EventProvider } from "@/context/EventContext";

const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
  weight: "100 900",
});
const geistMono = localFont({
  src: "./fonts/GeistMonoVF.woff",
  variable: "--font-geist-mono",
  weight: "100 900",
});

export const metadata = {
  title: "JODAMI",
  description: "조직문화 어시스턴트",
};

export default function RootLayout({ children }) {
  // SSR 단계에서 ``user_role`` / ``access_token_exp`` 쿠키를 읽어 헤더의
  // 첫 렌더 가시성(Admin 링크 / 로그아웃 vs 로그인) 을 결정한다. 권한 검증은
  // 백엔드 JWT 가 담당하므로 본 정보는 표시용 힌트일 뿐이다.
  const cookieStore = cookies();
  const initialUserRole = cookieStore.get("user_role")?.value || null;
  const expCookie = cookieStore.get("access_token_exp")?.value;
  const expSec = expCookie ? Number(expCookie) : 0;
  const initialIsAuthenticated =
    Number.isFinite(expSec) && expSec > Math.floor(Date.now() / 1000);

  return (
    <html lang="en">
      <body
        suppressHydrationWarning
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <UserProvider>
          <EventProvider>
            <Header
              initialIsAuthenticated={initialIsAuthenticated}
              initialUserRole={initialUserRole}
            />
            <div className="pt-12 min-h-screen flex flex-col">
              {children}
            </div>
          </EventProvider>
        </UserProvider>
      </body>
    </html>
  );
}
