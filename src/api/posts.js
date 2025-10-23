import { request } from "./client";

// 공통 변환기: 백엔드 필드명이 다를 수 있으니 여기서 맞춘 뒤 UI로 전달
const normalize = (x) => ({
  id: x.id ?? x._id ?? x.postId,
  title: x.title ?? x.subject,
  content: x.content ?? x.body ?? "",
  createdAt: x.createdAt ?? x.created_at ?? x.date ?? null,
});

export const listPosts = async () => {
  const data = await request("/posts");
  const arr = Array.isArray(data) ? data : data?.items || [];
  return arr.map(normalize);
};

export const getPost = async (id) => {
  const x = await request(`/posts/${id}`);
  return normalize(x);
};

export const createPost = async ({ title, content }) => {
  const created = await request("/posts", {
    method: "POST",
    body: { title, content },
  });
  return normalize(created);
};

export const updatePost = async (id, { title, content }) => {
  const updated = await request(`/posts/${id}`, {
    method: "PUT",
    body: { title, content },
  });
  return normalize(updated);
};

export const deletePost = async (id) =>
  request(`/posts/${id}`, { method: "DELETE" });
