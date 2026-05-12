/**
 * apiClient.js
 * JWT 인터셉터가 내장된 Fetch API 래퍼.
 *
 * 동작 순서:
 * 1. 요청 직전, `access_token_exp` 쿠키를 읽어 만료 여부를 확인합니다.
 * 2. 만료됐거나 만료 30초 이내이면 `/api/auth/refresh`를 호출해 토큰을 갱신합니다.
 * 3. refresh 실패 시 `/login`으로 리다이렉트합니다.
 * 4. 모든 요청은 Next.js Route Handler를 통해 프록시되므로,
 *    httpOnly 쿠키의 access_token은 서버사이드에서 Authorization 헤더로 주입됩니다.
 *
 * 사용 방법:
 *   import { apiClient } from "@/lib/apiClient";
 *   const data = await apiClient.get("/api/v1/some-endpoint");
 */

const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
const BASE_URL = `${BACKEND_URL}/api/v1`;
const REFRESH_ENDPOINT = "/api/auth/refresh";
const LOGIN_PATH = "/login";
/**
 * 만료까지 남은 시간이 이 값(초) 이하면 사전 갱신.
 *
 * 0 에 가깝게 두면 board listing 등 일반 GET 의 매 요청마다 사전 refresh
 * round-trip 이 끼지 않아 첫 로드 RTT 가 개선된다. 진짜 만료(쿠키 부재 또는
 * 음수 잔여) 인 경우는 여전히 사전 갱신되고, 그 외에는 401 응답이 발생할 때
 * 재시도 흐름이 fallback 으로 동작한다.
 */
const PREEMPTIVE_REFRESH_BUFFER_SEC = 5;

let isRefreshing = false;
/** @type {Array<Function>} */
let refreshWaiters = [];

/**
 * 현재 시각 기준 access_token이 만료됐는지(또는 곧 만료인지) 확인합니다.
 * `access_token_exp` 쿠키(non-httpOnly)를 읽어 판단합니다.
 * @returns {boolean}
 */
function isAccessTokenExpired() {
  if (typeof document === "undefined") return false; // SSR 환경 무시

  const match = document.cookie
    .split("; ")
    .find((row) => row.startsWith("access_token_exp="));

  if (!match) return true; // 쿠키 없으면 만료 간주

  const exp = parseInt(match.split("=")[1], 10);
  if (isNaN(exp)) return true;

  const nowSec = Math.floor(Date.now() / 1000);
  return exp - nowSec <= PREEMPTIVE_REFRESH_BUFFER_SEC;
}

/**
 * 토큰 갱신을 요청합니다. 동시 다중 호출 시 하나만 실행하고 나머지는 대기합니다.
 * @returns {Promise<boolean>} 갱신 성공 여부
 */
async function refreshAccessToken() {
  if (isRefreshing) {
    // 이미 갱신 중이면 완료될 때까지 대기
    return new Promise((resolve) => {
      refreshWaiters.push(resolve);
    });
  }

  isRefreshing = true;

  try {
    const res = await fetch(REFRESH_ENDPOINT, {
      method: "POST",
      credentials: "include",
    });

    if (res.ok) {
      const json = await res.json();
      if (json.data && json.data.access_token) {
        localStorage.setItem("accessToken", json.data.access_token);
        if (json.data.user) {
          localStorage.setItem("user", JSON.stringify(json.data.user));
        }
      }
      refreshWaiters.forEach((resolve) => resolve(true));
      refreshWaiters = [];
      return true;
    }
    
    refreshWaiters.forEach((resolve) => resolve(false));
    refreshWaiters = [];
    return false;
  } catch (error) {
    console.error("Refresh failed:", error);
    refreshWaiters.forEach((resolve) => resolve(false));
    refreshWaiters = [];
    return false;
  } finally {
    isRefreshing = false;
  }
}

/**
 * 로그인 페이지로 리다이렉트합니다.
 * @param {string} [redirectTo] - 로그인 후 돌아올 경로
 */
function redirectToLogin(redirectTo) {
  if (typeof window === "undefined") return;
  const query = redirectTo ? `?redirect=${encodeURIComponent(redirectTo)}` : "";
  window.location.href = `${LOGIN_PATH}${query}`;
}

/**
 * 인터셉터가 내장된 fetch 래퍼.
 * @param {string} url - 요청 URL (Next.js Route Handler 또는 FastAPI 직접 경로)
 * @param {RequestInit} [options]
 * @param {boolean} [isRetry] - 재시도 여부 (무한 루프 방지)
 * @returns {Promise<Response>}
 */
async function fetchWithAuth(url, options = {}, isRetry = false) {
  // 1. 만료 사전 확인 → 갱신 시도 (최초 요청 시에만 수행)
  if (!isRetry && isAccessTokenExpired()) {
    const refreshed = await refreshAccessToken();
    if (!refreshed) {
      redirectToLogin(typeof window !== "undefined" ? window.location.pathname : undefined);
      throw new Error("인증이 만료되었습니다. 로그인 페이지로 이동합니다.");
    }
  }

  // 2. 인증 및 헤더 준비 (localStorage의 accessToken 활용)
  const token = typeof window !== "undefined" ? localStorage.getItem("accessToken") : null;
  
  if (!token && url.startsWith("/api/v1")) {
    console.warn("Auth required: Token missing from localStorage");
    return Promise.reject(new Error('AUTH_REQUIRED'));
  }

  const headers = {
    "Content-Type": "application/json",
    ...options.headers,
    ...(token ? { "Authorization": `Bearer ${token}` } : {}),
  };
  // 재시도시 브라우저가 쿠키 저장소를 업데이트할 시간을 주기 위해 지연 추가
  if (isRetry) {
    await new Promise(resolve => setTimeout(resolve, 300));
  }

  // 3. 최종 URL 생성 및 요청 실행
  // 백엔드 직접 호출을 위해 BASE_URL 또는 BACKEND_URL을 접두어로 사용합니다. (프록시 우회)
  const requestUrl = url.startsWith("http") 
    ? url 
    : url.startsWith("/api/v1") 
      ? `${BACKEND_URL}${url}` 
      : `${BASE_URL}${url}`;

  console.log(`[apiClient] Request: ${options.method || "GET"} ${requestUrl}`);

  const response = await fetch(requestUrl, {
    ...options,
    credentials: "include",
    headers,
  });

  // 3. 401 응답 → 토큰 갱신 후 딱 한 번만 재시도
  if (response.status === 401 && !isRetry) {
    const oldExp = document.cookie.match(/access_token_exp=([^;]+)/)?.[1];
    console.warn(`[apiClient] 401 Unauthorized for ${url}. Attempting token refresh... (Old Exp: ${oldExp})`);
    
    const refreshed = await refreshAccessToken();
    
    if (refreshed) {
      return fetchWithAuth(url, options, true);
    }
    console.error(`[apiClient] Refresh failed for ${url}. Redirecting to login.`);
    redirectToLogin(typeof window !== "undefined" ? window.location.pathname : undefined);
    throw new Error("인증이 만료되었습니다. 로그인 페이지로 이동합니다.");
  }

  // 4. 500 응답 → 1초 후 딱 한 번만 재시도 (서버 부하 대응)
  if (response.status === 500 && !isRetry) {
    console.warn(`[apiClient] 500 Internal Server Error for ${url}. Retrying in 1s...`);
    await new Promise(resolve => setTimeout(resolve, 1000));
    return fetchWithAuth(url, options, true);
  }

  // 5. 기타 에러는 그대로 반환하여 서비스 레이어에서 처리
  return response;
}

export const apiClient = {
  /**
   * GET 요청
   * @param {string} url
   * @param {RequestInit} [options]
   */
  async get(url, options = {}) {
    return fetchWithAuth(url, { ...options, method: "GET" });
  },

  /**
   * POST 요청
   * @param {string} url
   * @param {unknown} body
   * @param {RequestInit} [options]
   */
  async post(url, body, options = {}) {
    return fetchWithAuth(url, {
      ...options,
      method: "POST",
      body: JSON.stringify(body),
    });
  },

  /**
   * PATCH 요청
   * @param {string} url
   * @param {unknown} body
   * @param {RequestInit} [options]
   */
  async patch(url, body, options = {}) {
    return fetchWithAuth(url, {
      ...options,
      method: "PATCH",
      body: JSON.stringify(body),
    });
  },

  /**
   * DELETE 요청
   * @param {string} url
   * @param {RequestInit} [options]
   */
  async delete(url, options = {}) {
    return fetchWithAuth(url, { ...options, method: "DELETE" });
  },
};
