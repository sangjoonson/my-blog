// src/pages/PostForm.jsx
import { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { request } from "../api/client";

export default function PostForm() {
  const nav = useNavigate();
  const { id } = useParams();
  const isEdit = !!id;

  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [err, setErr] = useState("");
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(isEdit);

  // 수정 모드라면 기존 글 불러오기
  useEffect(() => {
    let ignore = false;
    if (!isEdit) return;
    (async () => {
      try {
        setLoading(true);
        const data = await request(`/posts/${id}`);
        const p = data?.post || data?.data || data;
        if (!ignore) {
          setTitle(p?.title || "");
          setBody(p?.content || p?.body || "");
        }
      } catch (e) {
        if (!ignore) setErr(String(e?.message || e));
      } finally {
        if (!ignore) setLoading(false);
      }
    })();
    return () => {
      ignore = true;
    };
  }, [id, isEdit]);

  async function onSubmit(e) {
    e.preventDefault();
    if (saving) return;

    const t = title.trim();
    const c = body.trim();
    if (!t || !c) {
      setErr("[400]\n제목과 내용을 입력해주세요.");
      return;
    }

    setErr("");
    setSaving(true);
    try {
      if (isEdit) {
        await request(`/posts/${id}`, {
          method: "PUT",
          body: { title: t, content: c },
        });
      } else {
        const created = await request("/posts", {
          method: "POST",
          body: { title: t, content: c },
        });
        const newId =
          created?.id ?? created?._id ?? created?.data?.id ?? created?.post?.id;
        if (newId) {
          window.dispatchEvent(new Event("posts:changed"));
          return nav(`/posts/${newId}`, { replace: true });
        }
      }
      window.dispatchEvent(new Event("posts:changed"));
      nav("/home", { replace: true });
    } catch (e) {
      setErr(String(e?.message || e));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="container">
      <div className="detail-top" style={{ marginBottom: 12 }}>
        <Link to="/home" className="detail-back">← 목록</Link>
      </div>

      <div className="card">
        <div className="card-body" style={{ paddingBottom: 0 }}>
          <h1 className="detail-title" style={{ marginTop: 0 }}>
            {isEdit ? "✏️ 글 수정" : "📝 새 글"}
          </h1>

          {err && (
            <p style={{ color: "crimson", whiteSpace: "pre-wrap", marginTop: 6 }}>
              {err}
            </p>
          )}

          {loading ? (
            <p style={{ opacity: 0.7, marginTop: 8 }}>불러오는 중…</p>
          ) : (
            <form onSubmit={onSubmit} style={{ display: "grid", gap: 12, marginTop: 14 }}>
              <label style={{ display: "grid", gap: 6 }}>
                <span style={{ opacity: 0.9, fontSize: 14 }}>제목</span>
                <input
                  className="input"
                  placeholder="제목을 입력하세요"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
              </label>

              <label style={{ display: "grid", gap: 6 }}>
                <span style={{ opacity: 0.9, fontSize: 14 }}>내용</span>
                <textarea
                  className="input"
                  placeholder="내용을 입력하세요"
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  rows={12}
                  required
                  style={{ lineHeight: 1.6 }}
                />
              </label>

              <div className="card-footer" style={{ paddingLeft: 0, paddingRight: 0 }}>
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => nav(-1)}
                  disabled={saving}
                >
                  ← 취소
                </button>
                <button className="btn btn-primary" type="submit" disabled={saving}>
                  {saving ? "저장 중..." : isEdit ? "수정하기" : "게시하기"}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
