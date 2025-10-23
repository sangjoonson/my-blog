// src/App.jsx
import { Routes, Route, Navigate } from "react-router-dom";
import { isAuthed } from "./api/auth.js";

import Home from "./pages/Home.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import PostDetail from "./pages/PostDetail.jsx";
import PostForm from "./pages/PostForm.jsx";

// 로그인 필요한 라우트 가드
function Protected({ children }) {
  return isAuthed() ? children : <Navigate to="/" replace />;
}

// 처음 진입(/) 시: 로그인 상태면 /home, 아니면 로그인 화면
function Landing() {
  return isAuthed() ? <Navigate to="/home" replace /> : <Login />;
}

export default function App() {
  return (
    <Routes>
      {/* 기본 진입 */}
      <Route path="/" element={<Landing />} />

      {/* 인증 전 */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* 인증 후 */}
      <Route
        path="/home"
        element={
          <Protected>
            <Home />
          </Protected>
        }
      />
      <Route
        path="/posts/new"
        element={
          <Protected>
            <PostForm />
          </Protected>
        }
      />
      <Route
        path="/posts/:id"
        element={
          <Protected>
            <PostDetail />
          </Protected>
        }
      />
      <Route
        path="/posts/:id/edit"
        element={
          <Protected>
            <PostForm />
          </Protected>
        }
      />

      {/* 그 외 경로 */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
