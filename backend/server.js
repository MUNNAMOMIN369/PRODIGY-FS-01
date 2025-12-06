// backend/server.js
import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import { connectDB } from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import { authMiddleware } from "./middlewares/auth.js";

dotenv.config();

const app = express();

app.use(express.json());

// CORS – no credentials now, just allow your frontend origin
const CLIENT_URL = process.env.CLIENT_URL || "http://127.0.0.1:5500";
app.use(
  cors({
    origin: CLIENT_URL,
  })
);

// DB
const mongoUri =
  process.env.MONGO_URI || "mongodb://127.0.0.1:27017/secure_auth_db";
connectDB(mongoUri);

// Routes
app.use("/api/auth", authRoutes);

// Example protected test route
app.get("/api/protected", authMiddleware, (req, res) => {
  res.json({
    message: "Protected route OK",
    userId: req.userId,
    role: req.userRole,
  });
});

// 404 handler
app.use((req, res) => {
  if (req.path.startsWith("/api/")) {
    return res.status(404).json({ message: "API endpoint not found" });
  }
  res.status(404).send("Not found");
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Frontend allowed origin: ${CLIENT_URL}`);
});
