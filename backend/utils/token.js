// backend/utils/token.js
import jwt from "jsonwebtoken";

export const createAuthToken = (userId, role) => {
  return jwt.sign(
    { userId, role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "1d" }
  );
};

export const sendAuthCookie = (res, token) => {
  res.cookie("token", token, {
    httpOnly: true,
    secure: process.env.COOKIE_SECURE === "true", // false in dev
    sameSite: "lax",
    maxAge: 24 * 60 * 60 * 1000, // 1 day
  });
};
