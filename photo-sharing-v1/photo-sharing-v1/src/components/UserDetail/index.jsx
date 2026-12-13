import React, { useState, useEffect } from "react";
import fetchModel from "../../lib/fetchModelData";
import "./styles.css";
import { Link, useParams } from "react-router-dom";

function UserDetail() {
  const { userId } = useParams();
  const [user, setUser] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    setUser(null);
    setError("");

    const fetchData = async () => {
      try {
        const res = await fetchModel(`/user/${userId}`);
        setUser(res);
      } catch (err) {
        setError(err.message);
      }
    };
    fetchData();
  }, [userId]);
  if (error) return <p className="error">{error}</p>;
  if (!user) return <p>Loading...</p>;

  return (
    <div>
      <h2>
        {user.first_name} {user.last_name}
      </h2>

      <p>
        <b>Location:</b> {user.location || "-"}
      </p>

      <p>
        <b>Description:</b> {user.description || "-"}
      </p>

      <p>
        <b>Occupation:</b> {user.occupation || "-"}
      </p>

      <Link to={`/photos/${user._id}`}>Xem ảnh của user này</Link>
    </div>
  );
}

export default UserDetail;
