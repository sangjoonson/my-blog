// src/api/auth.js

// 전역 알림 이벤트 (필요 시 화면 갱신에 사용)
export const AUTH_EVENT = "auth:changed";

// ===== Token =====
export function getToken() {
  return localStorage.getItem("auth_token") || "";
}
export function setToken(token) {
  localStorage.setItem("auth_token", token);
  window.dispatchEvent(new Event(AUTH_EVENT));
}
export function clearToken() {
  localStorage.removeItem("auth_token");
  localStorage.removeItem("auth_user"); // ✅ 함께 정리
  window.dispatchEvent(new Event(AUTH_EVENT));
}
export function isAuthed() {
  return !!getToken();
}

// ===== User (로그인 응답의 user: { id, username, ... }) =====
export function setUser(user) {
  try {
    localStorage.setItem("auth_user", JSON.stringify(user || {}));
  } catch {
    // no-op
  }
}
export function getUser() {
  try {
    return JSON.parse(localStorage.getItem("auth_user") || "{}");
  } catch {
    return {};
  }
}

// ===== JWT payload helpers =====

// base64url → 문자열
function b64urlDecode(s) {
  try {
    s = s.replace(/-/g, "+").replace(/_/g, "/");
    const pad = s.length % 4 ? 4 - (s.length % 4) : 0;
    return atob(s + "=".repeat(pad));
  } catch {
    return "";
  }
}

// ✅ JWT에서 user id 추출 (sub / userId / uid 등 다양성 대응)
export function getUserIdFromToken() {
  const tok = getToken();
  if (!tok.includes(".")) return null;
  const [, payload] = tok.split(".");
  try {
    const json = JSON.parse(b64urlDecode(payload) || "{}");
    return (
      json.sub || json.userId || json.uid || json.id || json.user_id || null
    );
  } catch {
    return null;
  }
}

// (옵션) JWT에서 username/name/email 추출
export function getUserNameFromToken() {
  const tok = getToken();
  if (!tok.includes(".")) return null;
  const [, payload] = tok.split(".");
  try {
    const json = JSON.parse(b64urlDecode(payload) || "{}");
    return json.username || json.name || json.email || null;
  } catch {
    return null;
  }
}

// ===== Convenience getters (프론트 표시용) =====

// 현재 사용자 ID (우선: 저장된 user.id → 폴백: 토큰)
export function getCurrentUserId() {
  const u = getUser();
  return (
    u?.id ??
    u?.userId ??
    u?.uid ??
    getUserIdFromToken() ??
    null
  );
}

// 현재 사용자 표시명 (username > name > email 순)
export function getCurrentUserName() {
  const u = getUser();
  return (
    u?.username ||
    u?.name ||
    u?.email ||
    getUserNameFromToken() ||
    null
  );
}

// 로그인 성공 응답을 한번에 저장할 때 편한 유틸
// 예: saveAuth({ token: data.token, user: data.user })
export function saveAuth({ token, user }) {
  if (token) setToken(token);
  if (user) setUser(user);
}

// (옵션) 구독 헬퍼
export function onAuthChange(cb) {
  function handler() { cb?.(); }
  window.addEventListener(AUTH_EVENT, handler);
  return () => window.removeEventListener(AUTH_EVENT, handler);
}
