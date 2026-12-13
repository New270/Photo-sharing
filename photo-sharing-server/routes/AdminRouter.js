const express = require("express");
const router = express.Router();
const bcrypt = require("bcryptjs");
const User = require("../db/userModel");

router.post("/login", async (req, res) => {
  const { login_name, password } = req.body || {};

  const cleanLogin = typeof login_name === "string" ? login_name.trim() : "";
  if (!cleanLogin || typeof password !== "string" || !password) {
    return res
      .status(400)
      .json({ message: "login_name and password are required" });
  }
  const user = await User.findOne({ login_name: cleanLogin });
  if (!user) {
    return res.status(400).json({ message: "Invalid login_name or password" });
  }
  const ok = await bcrypt.compare(password, user.password);
  if (!ok) {
    return res.status(400).json({ message: "Invalid login_name or password" });
  }

  req.session.userId = user._id.toString();

  res.status(200).json({
    _id: user._id,
    login_name: user.login_name,
    first_name: user.first_name,
    last_name: user.last_name,
  });
});

router.post("/logout", async (req, res) => {
  const tmp = req.session.userId;
  if (!tmp) {
    return res.status(400).json({ message: "Not logged in" });
  }
  req.session.destroy((callback) => {
    if (callback) {
      return res.status(500).json({ message: "Logout failed" });
    }
    res.clearCookie("connect.sid");
    res.status(200).json({ message: "Logged out" });
  });
});

router.get("/me", async (req, res) => {
  if (!req.session.userId) {
    return res.status(401).json({ message: "Not logged in" });
  }

  const user = await User.findById(
    req.session.userId,
    "_id login_name first_name last_name location description occupation",
  );

  if (!user) {
    return res.status(401).json({ message: "Not logged in" });
  }

  res.status(200).json({
    _id: user._id,
    login_name: user.login_name,
    first_name: user.first_name,
    last_name: user.last_name,
  });
});

module.exports = router;
