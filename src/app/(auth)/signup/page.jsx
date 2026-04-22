import { SignupForm } from "@/features/auth/components/SignupForm";

export const metadata = {
  title: "JODAMI - 회원가입",
  description: "조직문화 어시스턴트 회원가입",
};

/**
 * 회원가입 페이지.
 */
export default function SignupPage() {
  return <SignupForm />;
}
