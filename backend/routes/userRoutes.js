const jwt = require("jsonwebtoken");
const express = require("express");
const bcrypt = require("bcrypt");
const { body, validationResult } = require("express-validator");
const User = require("../models/User");
const logSecurityEvent = require("../middleware/logger");

const router = express.Router();

// ========================================
// Validation Middleware
// ========================================

const validate = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    logSecurityEvent(
      "VALIDATION_FAILED",
      `route=${req.path} errors=${errors
        .array()
        .map((error) => error.msg)
        .join(", ")}`
    );

    return res.status(400).json({
      errors: errors.array().map((error) => ({
        field: error.path,
        msg: error.msg,
      })),
    });
  }

  next();
};

// ========================================
// POST - User Signup
// ========================================

router.post(
  "/signup",
  [
    body("username")
      .isString()
      .bail()
      .trim()
      .isLength({ min: 3, max: 50 })
      .withMessage("Username must be between 3 and 50 characters"),

    body("email")
      .isString()
      .bail()
      .trim()
      .isEmail()
      .withMessage("Valid email is required"),

    body("password")
      .isString()
      .bail()
      .isLength({ min: 6, max: 72 })
      .withMessage("Password must be between 6 and 72 characters")
      .custom((value) => Buffer.byteLength(value, "utf8") <= 72)
      .withMessage("Password must not exceed 72 bytes"),
  ],
  validate,
  async (req, res, next) => {
    try {
      const { username, email, password } = req.body;

      // Check if username or email already exists
      const existingUser = await User.findOne({
        $or: [
          { username },
          { email },
        ],
      });

      if (existingUser) {
        return res.status(409).json({
          message: "Username or email already exists",
        });
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(password, 10);

      // Create new user
      const newUser = new User({
        username,
        email,
        password: hashedPassword,
      });

      await newUser.save();

      logSecurityEvent(
        "SIGNUP_SUCCESS",
        `userId=${newUser._id}`
      );

      res.status(201).json({
        message: "User created successfully",
      });

    } catch (error) {
      if (error.code === 11000) {
        return res.status(409).json({
          message: "Username or email already exists",
        });
      }

      next(error);
    }
  }
);

// ========================================
// POST - User Login
// ========================================

router.post(
  "/login",
  [
    body("username")
      .optional()
      .isString()
      .bail()
      .trim()
      .isLength({ min: 3, max: 50 })
      .withMessage("Invalid username"),

    body("email")
      .optional()
      .isString()
      .bail()
      .trim()
      .isEmail()
      .withMessage("Invalid email address"),

    body("password")
      .isString()
      .bail()
      .notEmpty()
      .withMessage("Password is required")
      .custom((value) => Buffer.byteLength(value, "utf8") <= 72)
      .withMessage("Password must not exceed 72 bytes"),
  ],
  validate,
  async (req, res, next) => {
    try {
      const { username, email, password } = req.body;

      // User must provide username or email
      if (!username && !email) {
        logSecurityEvent(
          "VALIDATION_FAILED",
          "route=login reason=missing_credentials"
        );

        return res.status(400).json({
          message: "Username or email is required",
        });
      }

      // Find user by username or email
      const user = email
        ? await User.findOne({ email })
        : await User.findOne({ username });

      if (!user) {
        logSecurityEvent(
          "LOGIN_FAILED",
          "reason=invalid_credentials"
        );

        return res.status(401).json({
          message: "Invalid username/email or password",
        });
      }

      // Compare password with hashed password
      const passwordMatch = await bcrypt.compare(
        password,
        user.password
      );

      if (!passwordMatch) {
        logSecurityEvent(
          "LOGIN_FAILED",
          "reason=invalid_credentials"
        );

        return res.status(401).json({
          message: "Invalid username/email or password",
        });
      }

      // Generate JWT token
      const token = jwt.sign(
        { userId: user._id },
        process.env.JWT_SECRET,
        { expiresIn: "1h" }
      );

      logSecurityEvent(
        "LOGIN_SUCCESS",
        `userId=${user._id}`
      );

      res.status(200).json({
        message: "Login successful",
        token,
      });

    } catch (error) {
      next(error);
    }
  }
);

module.exports = router;