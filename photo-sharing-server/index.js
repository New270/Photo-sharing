const express = require("express");
const app = express();
const cors = require("cors");
const session = require("express-session");
const path = require("path");
require("dotenv").config();

const dbConnect = require("./db/dbConnect");
const SchemaInfo = require("./db/schemaInfo");
const UserRouter = require("./routes/UserRouter");
const PhotoRouter = require("./routes/PhotoRouter");
const AdminRouter = require("./routes/AdminRouter");

dbConnect();

app.use(cors({ origin: "http://localhost:3000", credentials: true }));
app.use(express.json());

app.use(
  session({
    secret: process.env.SESSION_SECRET || "dev-secret",
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: "lax",
      secure: false,
    },
  }),
);
app.use("/images", express.static(path.join(__dirname, "images")));
app.get("/", (req, res) => {
  res.json({ message: "Photo Sharing API is running" });
});

app.get("/test/info", async (req, res) => {
  const info = await SchemaInfo.findOne({}).lean();
  if (!info) {
    return res.status(404).json({ message: "SchemaInfo not found" });
  }
  res.status(200).json(info);
});

app.use("/user", UserRouter);
app.use("/admin", AdminRouter);
app.use("/", PhotoRouter);

app.use((req, res) => {
  res.status(404).json({ error: "Endpoint not found" });
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: "Internal server error" });
});

app.listen(8081, () => {
  console.log("server listening on port 8081");
});
