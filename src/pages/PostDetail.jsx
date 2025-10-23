import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { request } from "../api/client";

// 다양한 스키마에서 작성자 추출
function getAuthor(p) {
  return (
    p.authorId ||
    p.author_id ||
    p.userId ||
    p.user_id ||
    p.author?.id ||
    p.author?.username ||
    p.author?.name ||
    p.username ||
    p.user ||
    p.author ||
    "unknown"
  );
}

function fmtDate(v) {
  if (!v) return "";
  try {
    const d = new Date(v);
    return new Intl.DateTimeFormat("ko-KR", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(d);
  } catch {
    return String(v);
  }
}

export default function PostDetail() {
  const { id } = useParams();
  const nav = useNavigate();

  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  useEffect(() => {
    let ignore = false;
    (async () => {
      setErr("");
      setLoading(true);
      try {
        const data = await request(`/posts/${id}`);
        // 서버 응답 모양 커버
        const p = data?.post || data?.data || data;
        if (!ignore) setPost(p);
      } catch (e) {
        if (!ignore) setErr(String(e?.message || e));
      } finally {
        if (!ignore) setLoading(false);
      }
    })();
    return () => { ignore = true; };
  }, [id]);

  async function onDelete() {
    if (!confirm("이 글을 삭제할까요?")) return;
    try {
      await request(`/posts/${id}`, { method: "DELETE" });
      window.dispatchEvent(new Event("posts:changed"));
      nav("/home", { replace: true });
    } catch (e) {
      alert("삭제 실패:\n" + String(e?.message || e));
    }
  }

  const title   = post?.title || post?.subject || "(제목 없음)";
  const content = post?.content || post?.body || post?.text || "";
  const author  = post ? getAuthor(post) : "";
  const created = post?.createdAt || post?.created_at || post?.created || post?.date;

  return (
    <div className="container">
      <div className="detail">
        <div className="detail-top">
          <Link to="/home" className="detail-back">← 목록</Link>
          <div className="detail-actions">
            <Link to={`/posts/${id}/edit`} className="btn btn-outline">✏️ 수정</Link>
            <button className="btn btn-danger" onClick={onDelete}>🗑️ 삭제</button>
          </div>
        </div>

        <h1 className="detail-title">{title}</h1>

        <div className="detail-meta">
          <span>👤 {author}</span>
          {created && <span>· {fmtDate(created)}</span>}
        </div>

        {err && <p style={{ color:"crimson", whiteSpace:"pre-wrap" }}>{err}</p>}
        {loading && <p style={{ opacity:.7 }}>불러오는 중…</p>}

        {!loading && (
          <div className="detail-content">
            {content || <i style={{ opacity:.7 }}>내용이 없습니다.</i>}
          </div>
        )}
      </div>
    </div>
  );
}
