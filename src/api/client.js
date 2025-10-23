// src/api/client.js
import { getToken, clearToken } from "./auth";

const BASE = (import.meta.env.VITE_API_BASE || "").replace(/\/$/, "");

/**
 * request(path, options)
 * - logoutOn401: true 일 때만 401에서 토큰 삭제(기본 false)
 * - 대부분의 화면(글쓰기, 프리패치 등)은 logoutOn401=false 권장
 * - 진짜 세션 체크(/auth/me) 같은 곳에서만 true 사용
 */
export async function request(
  path,
  { method = "GET", body, headers, logoutOn401 = false } = {}
) {
  const token = getToken();

  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(headers || {}),
    },
    body: body ? JSON.stringify(body) : undefined,
    credentials: "omit",
  });

  const ct = res.headers.get("content-type") || "";
  const data = ct.includes("application/json")
    ? await res.json().catch(() => ({}))
    : await res.text().catch(() => "");

  if (!res.ok) {
    if (res.status === 401) {
      // 🔒 기본적으로는 자동 로그아웃하지 않음
      if (logoutOn401) {
        clearToken(); // 정말 세션 만료 확인 시에만!
      }
      // 호출한 쪽에서 상황에 맞게 UI 처리하도록 메시지 통일
      throw new Error("UNAUTHORIZED");
    }

    const msg =
      typeof data === "string"
        ? data
        : data?.message || data?.error || JSON.stringify(data);
    throw new Error(`[${res.status}] ${res.statusText}\n${msg}`);
  }

  return data;
}
