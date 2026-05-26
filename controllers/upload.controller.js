import cloudinary from "../config/cloudinary.js";
import fs from "fs";

export const uploadImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: "No file uploaded" });
    }

    // upload temp file to Cloudinary
    const uploadResult = await cloudinary.uploader.upload(req.file.path, {
      folder: "socio-tech-messages",
    });

    // remove temp file
    fs.unlink(req.file.path, () => {});

    res.status(201).json({ success: true, url: uploadResult.secure_url });
  } catch (error) {
    console.log("Upload error:", error);
    res.status(500).json({ success: false, message: error.message || "Upload failed" });
  }
};

export default { uploadImage };
