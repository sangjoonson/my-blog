// src/components/PostCard.jsx
import { useNavigate } from "react-router-dom";
import { request } from "../api/client";

/* =========================
   Helpers
========================= */

// 작성자 이름/아이디 라벨 생성 (응답에 있는 값만 사용)
function getAuthorLabel(p = {}) {
  // 1) 이름(문자) 후보 우선
  const name =
    p.authorName ||
    p.author_name ||
    p.author?.name ||
    p.author?.username ||
    p.user?.name ||
    p.user?.username ||
    p.owner?.name ||
    p.owner?.username ||
    p.createdBy?.name ||
    p.createdBy?.username ||
    p.writer?.name ||
    p.writer?.username ||
    p.name ||
    p.username ||
    p.email;

  if (name) return name;

  // 2) id 후보 (응답에 있을 때만)
  const id =
    p.authorId ?? p.author_id ??
    p.userId ?? p.user_id ??
    p.ownerId ?? p.owner_id ??
    p.createdById ?? p.created_by_id ??
    p.writerId ?? p.writer_id ??
    p.createdBy ?? p.writer ?? p.author ?? p.user;

  if (id != null && id !== "") return `#${id}`;

  // 3) 더 이상 추정하지 않음
  return "#unknown";
}

// 본문 요약
function getSnippet(p = {}) {
  return (p.content ?? p.body ?? p.text ?? "").toString().trim();
}

/* =========================
   Component
========================= */
export default function PostCard({ post, onDeleted }) {
  const nav = useNavigate();
  const id = post.id || post._id;
  const author = getAuthorLabel(post);

  const title = post.title || post.subject || "(제목 없음)";
  const snippet = getSnippet(post);

  function openDetail() {
    if (id) nav(`/posts/${id}`);
  }

  function openEdit(e) {
    e.stopPropagation();
    if (id) nav(`/posts/${id}/edit`);
  }

  async function onDelete(e) {
    e.stopPropagation();
    if (!id) return;
    if (!confirm("이 글을 삭제할까요?")) return;
    try {
      await request(`/posts/${id}`, { method: "DELETE" });
      onDeleted?.(id);                 // 부모에서 목록 갱신(재조회 or 제거)
      // 필요하면 글로벌 새로고침 신호도:
      // window.dispatchEvent(new Event("posts:changed"));
    } catch (err) {
      alert("삭제 실패:\n" + String(err?.message || err));
    }
  }

  return (
    <article
      className="card"
      onClick={openDetail}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === "Enter" && openDetail()}
      style={{ cursor: "pointer" }}
      aria-label={`게시글: ${title}`}
    >
      <div className="card-body">
        <h3 className="card-title">{title}</h3>
        <div className="card-meta">👤 {author}</div>
        <p className="card-snippet">{snippet}</p>
      </div>

      <div className="card-footer">
        <button
          className="btn btn-outline"
          onClick={openEdit}
          aria-label="글 수정"
        >
          ✏️ 수정
        </button>
        <button
          className="btn btn-danger"
          onClick={onDelete}
          aria-label="글 삭제"
        >
          🗑️ 삭제
        </button>
      </div>
    </article>
  );
}
