import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { request } from "../api/client";
import { clearToken } from "../api/auth";
import PostCard from "../components/PostCard";

export default function Home() {
  const [posts, setPosts] = useState([]);
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(true);
  const nav = useNavigate();

  // 게시글 불러오기
  async function fetchPosts() {
    try {
      setLoading(true);
      const data = await request("/posts");
      const arr = Array.isArray(data)
        ? data
        : data?.posts || data?.data || [];
      setPosts(arr);
    } catch (e) {
      setErr(String(e?.message || e));
    } finally {
      setLoading(false);
    }
  }

  // 초기 로드 + 새 글/삭제 시 새로고침
  useEffect(() => {
    fetchPosts();
    const handler = () => fetchPosts();
    window.addEventListener("posts:changed", handler);
    return () => window.removeEventListener("posts:changed", handler);
  }, []);

  // 로그아웃
  function logout() {
    if (!confirm("정말 로그아웃하시겠습니까?")) return;
    clearToken();
    nav("/", { replace: true });
  }

  return (
    <div className="container">
      {/* 상단 헤더 */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 24,
        }}
      >
        <h1 style={{ margin: 0, fontSize: 26, fontWeight: 800 }}>게시글</h1>
        <div style={{ display: "flex", gap: 10 }}>
          <Link to="/posts/new" className="btn btn-primary">
            ✏️ 새 글
          </Link>
          <button onClick={logout} className="btn btn-outline">
            로그아웃
          </button>
        </div>
      </div>

      {/* 상태 표시 */}
      {err && (
        <p style={{ color: "crimson", whiteSpace: "pre-wrap", marginBottom: 16 }}>
          {err}
        </p>
      )}
      {loading && <p style={{ opacity: 0.7 }}>불러오는 중...</p>}

      {/* 게시글 목록 */}
      {!loading && posts.length === 0 ? (
        <p style={{ opacity: 0.7 }}>아직 작성된 글이 없습니다. ✍️</p>
      ) : (
        <div className="post-grid">
          {posts.map((p) => (
            <PostCard
              key={p.id || p._id}
              post={p}
              onDeleted={fetchPosts}
            />
          ))}
        </div>
      )}
    </div>
  );
}
