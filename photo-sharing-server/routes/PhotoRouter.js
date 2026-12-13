const express = require("express");
const Photo = require("../db/photoModel");
const User = require("../db/userModel");
const router = express.Router();
const requireLogin = require("../middleware/requireLogin");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const mongoose = require("mongoose");

const uploadDir = path.join(__dirname, "..", "images");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase() || ".jpg";
    cb(null, `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (!file.mimetype.startsWith("image/")) {
      return cb(new Error("Only image files are allowed"));
    }
    cb(null, true);
  },
});

router.get("/photosOfUser/:id", requireLogin, async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ message: "Invalid user id" });
  }

  const user = await User.findById(id, "_id");
  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  const photos = await Photo.find({ user_id: id }).lean();

  const commentUserIds = [
    ...new Set(
      photos.flatMap((p) =>
        p.comments
          .map((c) => (c.user_id ? c.user_id.toString() : null))
          .filter(Boolean),
      ),
    ),
  ];

  const commentUsers = await User.find(
    { _id: { $in: commentUserIds } },
    "_id first_name last_name",
  ).lean();

  const userMap = new Map(commentUsers.map((u) => [u._id.toString(), u]));
  const result = photos.map((p) => ({
    _id: p._id,
    user_id: p.user_id,
    file_name: p.file_name,
    date_time: p.date_time,
    comments: p.comments.map((c) => ({
      _id: c._id,
      comment: c.comment,
      date_time: c.date_time,
      parent_comment_id: c.parent_comment_id || null,
      user: c.user_id ? userMap.get(c.user_id.toString()) || null : null,
    })),
  }));

  res.status(200).json(result);
});

router.post("/commentsOfPhoto/:photo_id", requireLogin, async (req, res) => {
  const { photo_id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(photo_id)) {
    return res.status(400).json({ message: "Invalid photo id" });
  }

  const text =
    req.body && typeof req.body.comment === "string"
      ? req.body.comment.trim()
      : "";
  if (!text) {
    return res.status(400).json({ message: "Comment cannot be empty" });
  }

  const photo = await Photo.findById(photo_id);
  if (!photo) {
    return res.status(404).json({ message: "Photo not found" });
  }

  const parentId = req.body.parent_comment_id || null;
  if (parentId) {
    if (!mongoose.Types.ObjectId.isValid(parentId)) {
      return res.status(400).json({ message: "Invalid parent comment id" });
    }

    const parent = photo.comments.id(parentId);
    if (!parent) {
      return res
        .status(400)
        .json({ message: "Parent comment does not belong to this photo" });
    }
  }

  photo.comments.push({
    comment: text,
    user_id: req.session.userId,
    parent_comment_id: parentId,
  });
  await photo.save();

  const created = photo.comments[photo.comments.length - 1];

  const user = await User.findById(
    req.session.userId,
    "_id first_name last_name",
  );

  res.status(200).json({
    _id: created._id,
    comment: created.comment,
    date_time: created.date_time,
    parent_comment_id: created.parent_comment_id || null,
    user,
  });
});

router.post(
  "/photos/new",
  requireLogin,
  (req, res, next) => {
    upload.single("photo")(req, res, (err) => {
      if (err) {
        return res.status(400).json({ message: err.message });
      }
      next();
    });
  },
  async (req, res) => {
    const file = req.file;

    if (!file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    const photo = await Photo.create({
      file_name: file.filename,
      date_time: new Date(),
      user_id: req.session.userId,
    });
    res.status(200).json({
      _id: photo._id,
      user_id: photo.user_id,
      file_name: photo.file_name,
      date_time: photo.date_time,
      comments: [],
    });
  },
);

module.exports = router;
