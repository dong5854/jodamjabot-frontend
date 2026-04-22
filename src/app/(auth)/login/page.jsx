import { Suspense } from "react";
import { LoginForm } from "@/features/auth/components/LoginForm";

export const metadata = {
  title: "JODAMI - 로그인",
  description: "조직문화 어시스턴트 로그인",
};

/**
 * 로그인 페이지.
 * useSearchParams를 사용하는 LoginForm을 Suspense로 감쌉니다.
 */
export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="w-full max-w-md mx-auto bg-white rounded-2xl shadow-sm border border-gray-100 p-8 text-center text-gray-400 text-sm">
          불러오는 중...
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
