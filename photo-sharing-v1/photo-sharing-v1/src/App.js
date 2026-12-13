import "./App.css";

import {
  BrowserRouter as Router,
  Route,
  Routes,
  useNavigate,
  Navigate,
} from "react-router-dom";
import fetchModel from "./lib/fetchModelData";
import React, { useState, useEffect } from "react";
import TopBar from "./components/TopBar";
import UserDetail from "./components/UserDetail";
import UserList from "./components/UserList";
import UserPhotos from "./components/UserPhotos";
import LoginRegister from "./components/LoginRegister";
import Profile from "./components/Profile";

function ProtectedRoute({ user, children }) {
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  return children;
}

function AppLayout() {
  const [user, setUser] = useState(undefined);
  const [photoVersion, setPhotoVersion] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    fetchModel("/admin/me")
      .then((data) => setUser(data))
      .catch(() => setUser(null));
  }, []);

  const handleLogout = async () => {
    try {
      await fetchModel("/admin/logout", { method: "POST" });
    } catch (err) {
      // bỏ qua
    }
    setUser(null);
    navigate("/login");
  };

  const handlePhotoAdded = () => {
    setPhotoVersion((v) => v + 1);
    if (user?._id) {
      navigate(`/photos/${user._id}`);
    }
  };

  if (user === undefined) {
    return <p style={{ padding: 20 }}>Đang kiểm tra đăng nhập...</p>;
  }

  return (
    <>
      <TopBar
        user={user}
        onLogout={handleLogout}
        onPhotoAdded={handlePhotoAdded}
      />

      <div className="main">
        {user && (
          <aside className="sidebar">
            <UserList />
          </aside>
        )}

        <main className="content">
          <Routes>
            <Route
              path="/login"
              element={
                user ? (
                  <Navigate to={`/users/${user._id}`} replace />
                ) : (
                  <LoginRegister onLogin={setUser} />
                )
              }
            />

            <Route
              path="/users"
              element={
                <ProtectedRoute user={user}>
                  <p>Chọn một user ở danh sách bên trái.</p>
                </ProtectedRoute>
              }
            />

            <Route
              path="/users/:userId"
              element={
                <ProtectedRoute user={user}>
                  <UserDetail />
                </ProtectedRoute>
              }
            />

            <Route
              path="/photos/:userId"
              element={
                <ProtectedRoute user={user}>
                  <UserPhotos photoVersion={photoVersion} />
                </ProtectedRoute>
              }
            />

            <Route
              path="/profile"
              element={
                <ProtectedRoute user={user}>
                  <Profile user={user} photoVersion={photoVersion} />
                </ProtectedRoute>
              }
            />

            <Route
              path="/"
              element={
                <Navigate to={user ? `/users/${user._id}` : "/login"} replace />
              }
            />

            <Route path="*" element={<p>404 - Không tìm thấy trang</p>} />
          </Routes>
        </main>
      </div>
    </>
  );
}

function App() {
  return (
    <Router>
      <AppLayout />
    </Router>
  );
}

export default App;
