import React, { useState, useEffect, useCallback } from "react";
import "./styles.css";
import { Link, useParams } from "react-router-dom";
import fetchModel, { imageUrl } from "../../lib/fetchModelData";

function formatDate(value) {
  return value ? new Date(value).toLocaleString("vi-VN") : "";
}

function UserPhotos({ photoVersion = 0 }) {
  const { userId } = useParams();

  const [photos, setPhotos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [commentTexts, setCommentTexts] = useState({});
  const [replyTo, setReplyTo] = useState(null);
  const [replyText, setReplyText] = useState("");

  const loadPhotos = useCallback(async () => {
    try {
      const data = await fetchModel(`/photosOfUser/${userId}`);
      setPhotos(data);
      setError("");
    } catch (err) {
      setError(err.message);
    }
  }, [userId]);

  useEffect(() => {
    setLoading(true);
    loadPhotos().finally(() => setLoading(false));
  }, [loadPhotos, photoVersion]);

  const addComment = async (e, photoId) => {
    e.preventDefault();

    const text = (commentTexts[photoId] || "").trim();
    if (!text) {
      setError("Comment không được rỗng");
      return;
    }

    try {
      await fetchModel(`/commentsOfPhoto/${photoId}`, {
        method: "POST",
        body: JSON.stringify({ comment: text }),
      });

      setCommentTexts({ ...commentTexts, [photoId]: "" });
      await loadPhotos();
    } catch (err) {
      setError(err.message);
    }
  };

  const addReply = async (e, photoId, parentId) => {
    e.preventDefault();

    const text = replyText.trim();
    if (!text) {
      setError("Reply không được rỗng");
      return;
    }

    try {
      await fetchModel(`/commentsOfPhoto/${photoId}`, {
        method: "POST",
        body: JSON.stringify({
          comment: text,
          parent_comment_id: parentId,
        }),
      });

      setReplyText("");
      setReplyTo(null);
      await loadPhotos();
    } catch (err) {
      setError(err.message);
    }
  };

  const renderComment = (photo, comment, isReply) => {
    const parent = isReply
      ? photo.comments.find(
          (c) => String(c._id) === String(comment.parent_comment_id),
        )
      : null;

    return (
      <div key={comment._id} className={isReply ? "comment reply" : "comment"}>
        <div>
          <Link to={`/users/${comment.user?._id}`}>
            {comment.user?.first_name} {comment.user?.last_name}
          </Link>
          <span> — {formatDate(comment.date_time)}</span>
        </div>

        {isReply && (
          <div className="reply-label">
            ↳ Trả lời{" "}
            {parent?.user
              ? `${parent.user.first_name} ${parent.user.last_name}`.trim()
              : ""}
          </div>
        )}

        <p>{comment.comment}</p>

        {!isReply && (
          <button
            type="button"
            onClick={() => {
              setReplyTo({
                photoId: photo._id,
                commentId: comment._id,
              });
              setReplyText("");
            }}
          >
            Trả lời
          </button>
        )}

        {replyTo &&
          replyTo.photoId === photo._id &&
          replyTo.commentId === comment._id && (
            <form
              className="comment-form"
              onSubmit={(e) => addReply(e, photo._id, comment._id)}
            >
              <input
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder={`Trả lời ${comment.user?.first_name || ""}`}
              />
              <button type="submit">Gửi</button>
              <button type="button" onClick={() => setReplyTo(null)}>
                Hủy
              </button>
            </form>
          )}
      </div>
    );
  };

  if (loading) return <p>Loading...</p>;
  if (error && !photos.length) return <p className="error">{error}</p>;
  if (!photos.length) return <p>User nay chua co anh</p>;

  return (
    <div>
      {error && <p className="error">{error}</p>}

      {photos.map((photo) => {
        const roots = photo.comments.filter(
          (comment) => !comment.parent_comment_id,
        );
        return (
          <div className="photo-card" key={photo._id}>
            <img src={imageUrl(photo.file_name)} alt={photo.file_name} />

            <p className="muted">{formatDate(photo.date_time)}</p>

            {roots.map((root) => {
              const replies = photo.comments.filter(
                (comment) =>
                  comment.parent_comment_id &&
                  String(comment.parent_comment_id) === String(root._id),
              );
              return (
                <div key={root._id}>
                  {renderComment(photo, root, false)}
                  {replies.map((reply) => renderComment(photo, reply, true))}
                </div>
              );
            })}

            <form
              className="comment-form"
              onSubmit={(e) => addComment(e, photo._id)}
            >
              <input
                value={commentTexts[photo._id] || ""}
                onChange={(e) =>
                  setCommentTexts({
                    ...commentTexts,
                    [photo._id]: e.target.value,
                  })
                }
                placeholder="Viết comment..."
              />
              <button type="submit">Gửi comment</button>
            </form>
          </div>
        );
      })}
    </div>
  );
}

export default UserPhotos;
