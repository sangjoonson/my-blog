// src/pages/Login.jsx
import { useState } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { setToken, setUser } from "../api/auth.js";

const BASE = (import.meta.env.VITE_API_BASE || "").replace(/\/$/, "");
const LOGIN_PATH = import.meta.env.VITE_AUTH_LOGIN_PATH || "/auth/login";

// 서버마다 토큰 키가 다를 수 있어 안전하게 추출
function pickToken(x) {
  if (!x) return "";
  if (typeof x === "string") return x;
  return (
    x.access_token ||
    x.token ||
    x.jwt ||
    x?.data?.access_token ||
    x?.data?.token ||
    x?.result?.token ||
    ""
  );
}

// 응답 본문 안전 파싱
async function parseRes(res) {
  const ct = res.headers.get("content-type") || "";
  if (ct.includes("application/json")) {
    try { return await res.json(); } catch { return {}; }
  }
  try { return await res.text(); } catch { return ""; }
}

export default function Login() {
  const nav = useNavigate();
  const loc = useLocation();

  // 과제 API는 username/password가 기본이지만, 이메일도 시도 가능하도록 유지
  const [id, setId] = useState(loc.state?.emailPrefill || "");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  async function onSubmit(e) {
    e.preventDefault();
    if (loading) return;
    setErr("");
    setLoading(true);

    try {
      // 이메일 형식이면 email, 아니면 username으로 보냄 (백엔드가 username만 받을 수도 있음)
      const idField = id.includes("@") ? { email: id } : { username: id };

      const res = await fetch(`${BASE}${LOGIN_PATH}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...idField, password }),
      });

      const data = await parseRes(res);

      if (!res.ok) {
        const msg = typeof data === "string"
          ? data
          : data?.message || data?.error || JSON.stringify(data);
        throw new Error(`[${res.status}] ${res.statusText}\n${msg}`);
      }

      // ✅ 토큰 저장
      const token = pickToken(data);
      if (!token) throw new Error("로그인 성공했지만 응답에 토큰이 없습니다.");
      setToken(token);

      // ✅ 유저 정보 저장 ({ id, username } 형태 기대)
      if (data?.user && (data.user.id != null || data.user.username)) {
        setUser(data.user);
      } else if (data?.data?.user) {
        setUser(data.data.user);
      } else {
        // user가 없다면 빈 객체로 초기화(표시용 폴백 방지)
        setUser({});
      }

      // 홈으로 이동 및 목록 새로고침 신호
      window.dispatchEvent(new Event("posts:changed"));
      nav("/home", { replace: true });
    } catch (e) {
      setErr(String(e?.message || e));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page-center">
      <div className="card" style={{ width: "min(420px, 92vw)" }}>
        <div className="card-body" style={{ paddingBottom: 0 }}>
          <h1 style={{ fontSize: 22, margin: "0 0 14px" }}>🔐 로그인</h1>

          <form onSubmit={onSubmit} style={{ display: "grid", gap: 12 }}>
            <input
              className="input"
              placeholder="이메일 또는 사용자 이름"
              value={id}
              onChange={(e) => setId(e.target.value)}
              autoFocus
              required
            />
            <input
              className="input"
              placeholder="비밀번호"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <button className="btn btn-primary" type="submit" disabled={loading}>
              {loading ? "로그인 중..." : "로그인"}
            </button>
          </form>

          {err && (
            <p style={{ color: "crimson", whiteSpace: "pre-wrap", marginTop: 10 }}>
              {err}
            </p>
          )}

          {/* 구분선 */}
          <div style={{ height: 1, background: "rgba(255,255,255,.1)", margin: "16px 0" }} />

          <Link className="btn btn-outline" to="/register">
            📝 회원가입
          </Link>
        </div>
      </div>
    </div>
  );
}
