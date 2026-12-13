import React, { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import fetchModel, { imageUrl } from "../../lib/fetchModelData";

function formatDate(value) {
  return value ? new Date(value).toLocaleString("vi-VN") : "";
}

function Profile({ user, photoVersion = 0 }) {
  const [tab, setTab] = useState("photos");
  const [photos, setPhotos] = useState([]);
  const [comments, setComments] = useState([]);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadData = useCallback(async () => {
    if (!user?._id) return;
    try {
      const [myPhotos, myComments] = await Promise.all([
        fetchModel(`/photosOfUser/${user._id}`),
        fetchModel(`/user/commentsOfUser/${user._id}`),
      ]);

      setPhotos(myPhotos);
      setComments(myComments);
      setError("");
    } catch (err) {
      setError(err.message);
    }
  }, [user?._id]);

  useEffect(() => {
    loadData();
  }, [loadData, photoVersion]);

  const handleUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("photo", file);

    try {
      await fetchModel("/photos/new", {
        method: "POST",
        body: formData,
      });

      e.target.value = "";
      setMessage("Upload anh thanh cong");
      setTab("photos");
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <h2>
        {user.first_name} {user.last_name}
      </h2>

      <p>
        <b>Add Photo:</b>{" "}
        <input type="file" accept="image/*" onChange={handleUpload} />
      </p>

      {message && <p className="success">{message}</p>}
      {error && <p className="error">{error}</p>}

      <div className="tabs">
        <button
          className={tab === "photos" ? "active" : ""}
          onClick={() => setTab("photos")}
        >
          Ảnh của tôi ({photos.length})
        </button>

        <button
          className={tab === "comments" ? "active" : ""}
          onClick={() => setTab("comments")}
        >
          Comment của tôi ({comments.length})
        </button>
      </div>

      {tab === "photos" ? (
        <div className="photo-grid">
          {photos.map((photo) => (
            <Link key={photo._id} to={`/photos/${user._id}`}>
              <img src={imageUrl(photo.file_name)} alt={photo.file_name} />
            </Link>
          ))}
        </div>
      ) : (
        <ul className="comment-list">
          {comments.map((comment) => (
            <li key={comment._id}>
              <Link to={`/photos/${comment.photo.user_id || user._id}`}>
                <img
                  className="thumb"
                  src={imageUrl(comment.photo.file_name)}
                  alt={comment.photo.file_name}
                />
              </Link>

              <div>
                <p>{comment.comment}</p>
                <small>{formatDate(comment.date_time)}</small>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default Profile;
