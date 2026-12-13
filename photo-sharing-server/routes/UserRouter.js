const express = require("express");
const User = require("../db/userModel");
const Photo = require("../db/photoModel");
const bcrypt = require("bcryptjs");
const router = express.Router();
const requireLogin = require("../middleware/requireLogin");
const mongoose = require("mongoose");

router.get("/list", requireLogin, async (req, res) => {
  const users = await User.find({}, "_id first_name last_name");
  res.status(200).json(users);
});

router.get("/commentsOfUser/:id", requireLogin, async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ message: "Invalid user id" });
  }

  const photos = await Photo.find(
    { "comments.user_id": id },
    "_id file_name user_id comments",
  ).lean();

  const comments = [];
  photos.forEach((p) => {
    p.comments
      .filter((c) => c.user_id && c.user_id.toString() === id)
      .forEach((c) => {
        comments.push({
          _id: c._id,
          comment: c.comment,
          date_time: c.date_time,
          parent_comment_id: c.parent_comment_id || null,
          photo: {
            _id: p._id,
            file_name: p.file_name,
            user_id: p.user_id,
          },
        });
      });
  });

  comments.sort((a, b) => new Date(b.date_time) - new Date(a.date_time));
  res.status(200).json(comments);
});

router.get("/:id", requireLogin, async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ message: "Invalid user id" });
  }
  const user = await User.findById(
    id,
    "_id first_name last_name location description occupation",
  );

  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  res.status(200).json(user);
});

router.post("/", async (req, res) => {
  try {
    const {
      login_name,
      password,
      first_name,
      last_name,
      location,
      description,
      occupation,
    } = req.body || {};

    const cleanLogin = typeof login_name === "string" ? login_name.trim() : "";
    const cleanFirst = typeof first_name === "string" ? first_name.trim() : "";
    const cleanLast = typeof last_name === "string" ? last_name.trim() : "";

    if (!cleanLogin) {
      return res.status(400).json({ message: "login_name is required" });
    }
    if (!cleanFirst) {
      return res.status(400).json({ message: "first_name is required" });
    }
    if (!cleanLast) {
      return res.status(400).json({ message: "last_name is required" });
    }
    if (typeof password !== "string" || !password.trim()) {
      return res.status(400).json({ message: "password is required" });
    }

    const euser = await User.findOne({ login_name: cleanLogin });
    if (euser) {
      return res.status(400).json({ message: "login_name already exists" });
    }
    const hashPassword = await bcrypt.hash(password, 10);
    const newUser = await User.create({
      login_name: cleanLogin,
      password: hashPassword,
      first_name: cleanFirst,
      last_name: cleanLast,
      location: location || "",
      description: description || "",
      occupation: occupation || "",
    });

    res.status(201).json({
      _id: newUser._id,
      login_name: newUser.login_name,
      first_name: newUser.first_name,
      last_name: newUser.last_name,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
