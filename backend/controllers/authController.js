// backend/controllers/authController.js
import User from "../models/User.js";
import jwt from "jsonwebtoken";

// Create JWT
const createAuthToken = (userId, role) => {
  return jwt.sign(
    { userId, role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "1d" }
  );
};

// ========== REGISTER ==========
export const register = async (req, res) => {
  try {
    const { username, email, password, role } = req.body;

    if (!username || !email || !password) {
      return res
        .status(400)
        .json({ message: "Username, email and password are required" });
    }

    const existing = await User.findOne({
      $or: [{ username }, { email }],
    });
    if (existing) {
      return res
        .status(409)
        .json({ message: "Username or email already in use" });
    }

    const user = new User({
      username,
      email,
      password,
      role: role || "user",
    });

    await user.save();

    const token = createAuthToken(user._id.toString(), user.role);

    const safeUser = {
      id: user._id,
      username: user.username,
      email: user.email,
      role: user.role,
    };

    return res.status(201).json({
      message: "Registered successfully",
      token, // frontend will store this
      user: safeUser,
    });
  } catch (err) {
    console.error("REGISTER error:", err);
    return res.status(500).json({ message: "Server error during registration" });
  }
};

// ========== LOGIN ==========
export const login = async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res
        .status(400)
        .json({ message: "Username and password are required" });
    }

    // login by username OR email
    const user = await User.findOne({
      $or: [{ username }, { email: username }],
    });

    if (!user) {
      return res
        .status(400)
        .json({ message: "Invalid username or password" });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res
        .status(400)
        .json({ message: "Invalid username or password" });
    }

    const token = createAuthToken(user._id.toString(), user.role);

    const safeUser = {
      id: user._id,
      username: user.username,
      email: user.email,
      role: user.role,
    };

    return res.json({
      message: "Login successful",
      token, // frontend stores this in localStorage
      user: safeUser,
    });
  } catch (err) {
    console.error("LOGIN error:", err);
    return res.status(500).json({ message: "Server error during login" });
  }
};

// ========== LOGOUT (optional) ==========
export const logout = (req, res) => {
  // With header-based JWT we just tell client to delete its token
  return res.json({ message: "Logged out" });
};

// ========== CURRENT USER (/auth/me) ==========
export const currentUser = async (req, res) => {
  try {
    if (!req.userId) {
      return res.status(401).json({ message: "Not authenticated" });
    }

    const user = await User.findById(req.userId).select("-password");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const safeUser = {
      id: user._id,
      username: user.username,
      email: user.email,
      role: user.role,
    };

    return res.json({ user: safeUser });
  } catch (err) {
    console.error("/auth/me error:", err);
    return res.status(500).json({ message: "Error fetching current user" });
  }
};
