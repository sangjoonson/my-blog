import { getUserIdFromToken } from "../api/auth";

// 이름 우선, 없으면 id, 그래도 없으면 현재 사용자 id(내 글일 때만 유효)
export function getAuthorLabel(p = {}) {
  // 1) 이름 후보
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
    p.name ||
    p.username ||
    p.email;

  if (name) return name;

  // 2) id 후보
  const id =
    p.authorId ?? p.author_id ??
    p.userId ?? p.user_id ??
    p.ownerId ?? p.owner_id ??
    p.createdById ?? p.created_by_id ??
    p.writerId ?? p.writer_id ??
    p.createdBy ?? p.writer ?? p.author ?? p.user;

  if (id != null && id !== "") return `#${id}`;

  // 3) 마지막 폴백(내 글일 경우에만 유효): 토큰에서 현재 사용자 id
  const me = getUserIdFromToken();
  return me ? `#${me}` : "#unknown";
}
