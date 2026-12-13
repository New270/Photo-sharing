import React, { useEffect, useRef, useState } from "react";
import { Link, matchPath, useLocation } from "react-router-dom";
import fetchModel from "../../lib/fetchModelData";

function TopBar({ user, onLogout, onPhotoAdded }) {
  const location = useLocation();
  const fileInputRef = useRef(null);
  const [contextLabel, setContextLabel] = useState("");
  const [uploadError, setUploadError] = useState("");

  useEffect(() => {
    if (!user) {
      setContextLabel("");
      return;
    }

    const userMatch = matchPath("/users/:userId", location.pathname);
    const photosMatch = matchPath("/photos/:userId", location.pathname);
    const targetId = userMatch?.params?.userId || photosMatch?.params?.userId;

    if (location.pathname === "/profile") {
      setContextLabel("My Profile");
      return;
    }

    if (location.pathname === "/users") {
      setContextLabel("Users");
      return;
    }

    if (!targetId) {
      setContextLabel("");
      return;
    }

    let cancelled = false;
    fetchModel(`/user/${targetId}`)
      .then((targetUser) => {
        if (cancelled) return;
        const fullName = `${targetUser.first_name || ""} ${targetUser.last_name || ""}`.trim();
        setContextLabel(
          photosMatch ? `Photos of ${fullName}` : `User: ${fullName}`,
        );
      })
      .catch(() => {
        if (!cancelled) setContextLabel("");
      });

    return () => {
      cancelled = true;
    };
  }, [user, location.pathname]);

  const handleUploadChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadError("");
    const formData = new FormData();
    formData.append("photo", file);

    try {
      await fetchModel("/photos/new", {
        method: "POST",
        body: formData,
      });
      e.target.value = "";
      if (onPhotoAdded) onPhotoAdded();
    } catch (err) {
      setUploadError(err.message);
    }
  };

  return (
    <nav className="nav">
      <Link to="/" className="brand">
        Tan — Photo Sharing
      </Link>

      <div className="nav-links">
        {user ? (
          <>
            {contextLabel && <span className="nav-context">{contextLabel}</span>}
            <Link to="/users">Users</Link>
            <Link to="/profile">My Profile</Link>
            <span>Hi {user.first_name}</span>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              style={{ display: "none" }}
              onChange={handleUploadChange}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
            >
              Add Photo
            </button>
            <button type="button" onClick={onLogout}>
              Logout
            </button>
            {uploadError && <span className="nav-error">{uploadError}</span>}
          </>
        ) : (
          <span>Please Login</span>
        )}
      </div>
    </nav>
  );
}

export default TopBar;
