"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { authService } from "@/features/auth/services/authService";
import { useUser } from "@/context/UserContext";

/**
 * 로그인 폼 상태 및 로직을 관리하는 커스텀 훅.
 * @returns {{
 *   form: { username: string, password: string },
 *   isLoading: boolean,
 *   error: string | null,
 *   handleChange: Function,
 *   handleSubmit: Function,
 * }}
 */
export function useLogin() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login } = useUser();

  const [form, setForm] = useState({ username: "", password: "" });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  /** @param {React.ChangeEvent<HTMLInputElement>} e */
  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (error) setError(null);
  };

  /** @param {React.FormEvent} e */
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.username.trim() || !form.password.trim()) {
      setError("아이디와 비밀번호를 입력해주세요.");
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const data = await authService.login(form);
      
      // 서버 응답 구조 변경(data.user.role)에 맞춰 토큰 및 유저 정보 추출
      const { access_token, user } = data;

      // 저장 순서 준수: accessToken -> user -> 상태 업데이트
      if (access_token) {
        localStorage.setItem("accessToken", access_token);
        console.log("DEBUG: accessToken stored in localStorage:", access_token.substring(0, 10) + "...");
      }
      
      if (user) {
        localStorage.setItem("user", JSON.stringify(user));
        console.log("DEBUG: user object stored in localStorage:", user);
      }

      // UserContext에 사용자 정보 저장
      login({
        userId: user?.sub || user?.userId || user?.username,
        username: user?.username,
        userRole: user?.role || user?.userRole,
        sub: user?.sub,
      });

      // redirect 파라미터가 있으면 해당 경로로, 없으면 /chat으로
      const redirectTo = searchParams.get("redirect") || "/chat";
      router.push(redirectTo);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return { form, isLoading, error, handleChange, handleSubmit };
}

/**
 * 회원가입 폼 상태 및 로직을 관리하는 커스텀 훅.
 * @returns {{
 *   form: { username: string, password: string, passwordConfirm: string, group_id: string },
 *   groups: Array<{ id: number, name: string }>,
 *   isLoading: boolean,
 *   isGroupLoading: boolean,
 *   error: string | null,
 *   success: boolean,
 *   handleChange: Function,
 *   handleSubmit: Function,
 * }}
 */
export function useSignup() {
  const router = useRouter();

  const [form, setForm] = useState({
    username: "",
    password: "",
    passwordConfirm: "",
    group_id: "",
  });
  const [groups, setGroups] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isGroupLoading, setIsGroupLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  // 컴포넌트 마운트 시 그룹 목록을 가져오기 위해 훅 외부에서 호출됩니다.
  // 목록을 받으면 아직 선택된 그룹이 없을 때 첫 번째 그룹을 기본값으로 지정한다.
  const loadGroups = async () => {
    setIsGroupLoading(true);
    try {
      const data = await authService.fetchGroups();
      setGroups(data);
      if (Array.isArray(data) && data.length > 0) {
        setForm((prev) =>
          prev.group_id ? prev : { ...prev, group_id: String(data[0].id) }
        );
      }
    } catch (err) {
      console.error("그룹 로드 실패:", err);
    } finally {
      setIsGroupLoading(false);
    }
  };

  /** @param {React.ChangeEvent<HTMLInputElement | HTMLSelectElement>} e */
  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (error) setError(null);
  };

  /** @param {React.FormEvent} e */
  const handleSubmit = async (e) => {
    e.preventDefault();

    // 프론트 유효성 검사 (백엔드 schema 규칙 미러링)
    const usernamePattern = /^[a-zA-Z0-9_-]{3,50}$/;
    if (!usernamePattern.test(form.username)) {
      setError("아이디는 3~50자의 영문, 숫자, _, - 만 사용 가능합니다.");
      return;
    }
    if (form.password.length < 8 || form.password.length > 72) {
      setError("비밀번호는 8~72자여야 합니다.");
      return;
    }
    if (form.password !== form.passwordConfirm) {
      setError("비밀번호가 일치하지 않습니다.");
      return;
    }
    if (!form.group_id) {
      setError("소속 그룹을 선택해주세요.");
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      await authService.signup({
        username: form.username,
        password: form.password,
        group_id: parseInt(form.group_id, 10),
      });

      setSuccess(true);
      setTimeout(() => router.push("/login"), 1500);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return {
    form,
    groups,
    isLoading,
    isGroupLoading,
    error,
    success,
    handleChange,
    handleSubmit,
    loadGroups,
  };
}
