import React, { useState, useEffect } from "react";
import { NavLink } from "react-router-dom";
import "./styles.css";
import fetchModel from "../../lib/fetchModelData";

function UserList() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetchModel("/user/list");
        setUsers(res);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <p>Loading...</p>;
  if (error) return <p className="error">{error}</p>;

  return (
    <div>
      <h3>Users</h3>

      <ul className="user-list">
        {users.map((user) => (
          <li key={user._id}>
            <NavLink
              to={`/users/${user._id}`}
              className={({ isActive }) => (isActive ? "active" : "")}
            >
              {user.first_name} {user.last_name}
            </NavLink>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default UserList;
