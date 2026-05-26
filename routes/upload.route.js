import { Router } from "express";
import multer from "multer";
import { uploadImage } from "../controllers/upload.controller.js";

const uploadRouter = Router();

// store uploads temporarily on disk before uploading to Cloudinary
const upload = multer({ dest: "uploads/" });

uploadRouter.post("/image", upload.single("image"), uploadImage);

export default uploadRouter;
