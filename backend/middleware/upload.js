const multer = require("multer");
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");

const uploadDir = path.join(__dirname, "../uploads");

fs.mkdirSync(uploadDir, { recursive: true });

const allowedTypes = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};

const upload = multer({
  storage: multer.memoryStorage(),

  limits: {
    fileSize: 2 * 1024 * 1024,
    files: 1,
  },

  fileFilter: (req, file, cb) => {
    if (!allowedTypes[file.mimetype]) {
      return cb(new Error("Only JPEG, PNG and WebP images are allowed"));
    }

    cb(null, true);
  },
});

const uploadProfilePicture = (req, res, next) => {
  upload.single("profile_picture")(req, res, (error) => {
    if (error) {
      return res.status(400).json({
        message:
          error.code === "LIMIT_FILE_SIZE"
            ? "Profile picture must not exceed 2 MB"
            : error.message,
      });
    }

    if (req.file) {
      const buffer = req.file.buffer;

      const isJpeg =
        buffer.length >= 3 &&
        buffer[0] === 0xff &&
        buffer[1] === 0xd8 &&
        buffer[2] === 0xff;

      const isPng =
        buffer.length >= 8 &&
        buffer.subarray(0, 8).equals(
          Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
        );

      const isWebp =
        buffer.length >= 12 &&
        buffer.toString("ascii", 0, 4) === "RIFF" &&
        buffer.toString("ascii", 8, 12) === "WEBP";

      const valid =
        (req.file.mimetype === "image/jpeg" && isJpeg) ||
        (req.file.mimetype === "image/png" && isPng) ||
        (req.file.mimetype === "image/webp" && isWebp);

      if (!valid) {
        return res.status(400).json({
          message: "Invalid image file",
        });
      }
    }

    next();
  });
};

const saveProfilePicture = async (file) => {
  if (!file) return "";

  const filename =
    crypto.randomUUID() + allowedTypes[file.mimetype];

  await fs.promises.writeFile(
    path.join(uploadDir, filename),
    file.buffer,
    { flag: "wx" }
  );

  return `/uploads/${filename}`;
};

const deleteProfilePicture = async (picturePath) => {
  if (!picturePath) return;

  const filename = path.basename(picturePath);

  if (!/^[a-f0-9-]{36}\.(jpg|png|webp)$/.test(filename)) {
    return;
  }

  try {
    await fs.promises.unlink(path.join(uploadDir, filename));
  } catch (error) {
    if (error.code !== "ENOENT") {
      console.error("Unable to remove profile picture");
    }
  }
};

module.exports = {
  uploadProfilePicture,
  saveProfilePicture,
  deleteProfilePicture,
};