const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const path = require("path");
require("dotenv").config();

const app = express();

/* =========================
   CORS (ONLY ONCE, AT TOP)
========================= */
app.use(
  cors({
    origin: [
      "http://localhost:5173",
      "https://pushonworkout.netlify.app",
    ],
    credentials: true,
  })
);

/* =========================
   MIDDLEWARE
========================= */
app.use(express.json());

/* =========================
   STATIC FILES
========================= */
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

/* =========================
   ROUTES
========================= */
app.use("/auth", require("./routes/auth"));
app.use("/admin", require("./routes/adminAuth"));
app.use("/admin", require("./routes/admin"));
app.use("/exercises", require("./routes/exercise"));
app.use("/user", require("./routes/user"));

/* =========================
   DB CONNECTION
========================= */
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB Connected"))
  .catch((err) => console.error("Mongo error", err));

/* =========================
   SERVER
========================= */
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
