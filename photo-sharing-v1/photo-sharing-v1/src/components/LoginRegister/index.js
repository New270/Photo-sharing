import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import fetchModel from "../../lib/fetchModelData";

const emptyRegister = {
  login_name: "",
  password: "",
  confirm: "",
  first_name: "",
  last_name: "",
  location: "",
  description: "",
  occupation: "",
};

function LoginRegister({ onLogin }) {
  const [isRegister, setIsRegister] = useState(false);
  const [loginForm, setLoginForm] = useState({
    login_name: "",
    password: "",
  });
  const [registerForm, setRegisterForm] = useState(emptyRegister);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const afterLogin = (user) => {
    onLogin(user);
    navigate(`/users/${user._id}`);
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const user = await fetchModel("/admin/login", {
        method: "POST",
        body: JSON.stringify(loginForm),
      });
      afterLogin(user);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    if (registerForm.password !== registerForm.confirm) {
      setError("Mật khẩu nhập lại không khớp");
      return;
    }

    if (
      !registerForm.login_name.trim() ||
      !registerForm.password.trim() ||
      !registerForm.first_name.trim() ||
      !registerForm.last_name.trim()
    ) {
      setError("Cần nhập login_name, password, first_name, last_name");
      return;
    }

    setLoading(true);
    try {
      await fetchModel("/user", {
        method: "POST",
        body: JSON.stringify({
          login_name: registerForm.login_name.trim(),
          password: registerForm.password,
          first_name: registerForm.first_name.trim(),
          last_name: registerForm.last_name.trim(),
          location: registerForm.location,
          description: registerForm.description,
          occupation: registerForm.occupation,
        }),
      });
      setRegisterForm(emptyRegister);
      setSuccess("Đăng ký thành công! Bạn có thể chuyển sang Login để đăng nhập.");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  function handleRegisterChange(e) {
    const { name, value } = e.target;
    setRegisterForm((prev) => ({ ...prev, [name]: value }));
  }

  function handleLoginChange(e) {
    const { name, value } = e.target;
    setLoginForm((prev) => ({ ...prev, [name]: value }));
  }

  return (
    <div className="login-page">
      <div className="login-box">
        <h2>Photo Sharing</h2>

        {error && <p className="error">{error}</p>}
        {success && <p className="success">{success}</p>}

        {!isRegister ? (
          <form onSubmit={handleLogin}>
            <input
              name="login_name"
              placeholder="Login name"
              value={loginForm.login_name}
              onChange={handleLoginChange}
            />

            <input
              name="password"
              type="password"
              placeholder="Password"
              value={loginForm.password}
              onChange={handleLoginChange}
            />

            <button type="submit" disabled={loading}>
              Login
            </button>
          </form>
        ) : (
          <form onSubmit={handleRegister}>
            <input
              name="login_name"
              placeholder="Login name"
              value={registerForm.login_name}
              onChange={handleRegisterChange}
            />

            <input
              name="first_name"
              placeholder="First name"
              value={registerForm.first_name}
              onChange={handleRegisterChange}
            />

            <input
              name="last_name"
              placeholder="Last name"
              value={registerForm.last_name}
              onChange={handleRegisterChange}
            />

            <input
              name="password"
              type="password"
              placeholder="Password"
              value={registerForm.password}
              onChange={handleRegisterChange}
            />

            <input
              name="confirm"
              type="password"
              placeholder="Confirm password"
              value={registerForm.confirm}
              onChange={handleRegisterChange}
            />
            <input
              name="location"
              placeholder="Location"
              value={registerForm.location}
              onChange={handleRegisterChange}
            />
            <input
              name="description"
              placeholder="Description"
              value={registerForm.description}
              onChange={handleRegisterChange}
            />
            <input
              name="occupation"
              placeholder="Occupation"
              value={registerForm.occupation}
              onChange={handleRegisterChange}
            />

            <button type="submit" disabled={loading}>
              Register Me
            </button>
          </form>
        )}

        <div className="switch">
          <button
            type="button"
            onClick={() => {
              setIsRegister(!isRegister);
              setError("");
              setSuccess("");
            }}
          >
            {isRegister
              ? "Đã có tài khoản? Login"
              : "Chưa có tài khoản? Register"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default LoginRegister;
