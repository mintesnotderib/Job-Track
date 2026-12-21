
import multer from "multer";
import { CloudinaryStorage } from "multer-storage-cloudinary";
import cloudinary from "../config/cloudinary.js";

const storage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: "jobtrack/cvs",
    resource_type: "raw",
    type: "authenticated",

    // Raw files should include their extension in the public ID.
    public_id: (req) => `cv-${req.user._id}-${Date.now()}.pdf`,
  },
});

const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
  fileFilter: (req, file, cb) => {
    if (
      file.mimetype !== "application/pdf" ||
      !file.originalname.toLowerCase().endsWith(".pdf")
    ) {
      return cb(new Error("Only PDF files are allowed."));
    }

    cb(null, true);
  },
});

export default upload;
