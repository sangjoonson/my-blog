// src/pages/Register.jsx
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

const BASE = (import.meta.env.VITE_API_BASE || "").replace(/\/$/, "");
const REGISTER_PATH = import.meta.env.VITE_AUTH_REGISTER_PATH || "/auth/register";

// JSON/텍스트 어떤 응답이 와도 안전하게 파싱
async function parseRes(res) {
  const ct = res.headers.get("content-type") || "";
  if (ct.includes("application/json")) {
    try { return await res.json(); } catch { return {}; }
  }
  try { return await res.text(); } catch { return ""; }
}

export default function Register() {
  const nav = useNavigate();
  const [username, setUsername] = useState("");
  const [email, setEmail]     = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  async function onSubmit(e) {
    e.preventDefault();
    if (loading) return;

    setErr("");
    setLoading(true);
    try {
      const res = await fetch(`${BASE}${REGISTER_PATH}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, email, password }),
      });

      const data = await parseRes(res);
      if (!res.ok) {
        const msg =
          typeof data === "string" ? data : data?.message || data?.error || JSON.stringify(data);
        throw new Error(`[${res.status}] ${res.statusText}\n${msg}`);
      }

      // 성공 UX: 로그인 페이지로 이동 + 이메일 프리필
      alert("회원가입 성공! 로그인 해주세요.");
      nav("/login", { replace: true, state: { emailPrefill: email } });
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
          <h1 className="detail-title" style={{ fontSize: 22, marginTop: 0 }}>
            📝 회원가입
          </h1>

          {err && (
            <p style={{ color: "crimson", whiteSpace: "pre-wrap", margin: "6px 0 10px" }}>
              {err}
            </p>
          )}

          <form onSubmit={onSubmit} style={{ display: "grid", gap: 12, marginTop: 6 }}>
            <label style={{ display: "grid", gap: 6 }}>
              <span style={{ opacity: 0.9, fontSize: 14 }}>사용자 이름</span>
              <input
                className="input"
                placeholder="예: sangjoon"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                autoFocus
                required
              />
            </label>

            <label style={{ display: "grid", gap: 6 }}>
              <span style={{ opacity: 0.9, fontSize: 14 }}>이메일</span>
              <input
                className="input"
                placeholder="예: sangjun@example.com"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </label>

            <label style={{ display: "grid", gap: 6 }}>
              <span style={{ opacity: 0.9, fontSize: 14 }}>비밀번호</span>
              <input
                className="input"
                placeholder="비밀번호"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </label>

            <div className="card-footer" style={{ paddingLeft: 0, paddingRight: 0 }}>
              <Link to="/login" className="btn btn-outline" style={{ marginRight: "auto" }}>
                ← 로그인으로
              </Link>
              <button className="btn btn-primary" type="submit" disabled={loading}>
                {loading ? "회원가입 중..." : "회원가입"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
