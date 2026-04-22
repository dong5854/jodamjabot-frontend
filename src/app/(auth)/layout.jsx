import "../globals.css";

export const metadata = {
  title: "JODAMI - 인증",
  description: "조직문화 어시스턴트 로그인/회원가입",
};

/**
 * 인증 페이지 전용 레이아웃.
 * Header를 제외하고 중앙 정렬된 단순한 레이아웃을 제공합니다.
 * @param {{ children: React.ReactNode }} props
 */
export default function AuthLayout({ children }) {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center px-4 py-12">
      {/* 배경 그라데이션 장식 */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden"
      >
        <div className="absolute -top-40 -right-40 w-96 h-96 rounded-full bg-brand-green/5 blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 rounded-full bg-brand-yellow/5 blur-3xl" />
      </div>

      <div className="relative w-full max-w-md">{children}</div>
    </div>
  );
}
