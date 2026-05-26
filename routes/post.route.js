import { Router } from "express";
import multer from "multer";

import { createPost, getPosts, likePost, commentOnPost } from "../controllers/post.controller.js";

const postRouter = Router();

// store uploads temporarily on disk before uploading to Cloudinary
const upload = multer({ dest: "uploads/" });

postRouter.post("/post", upload.single("image"), createPost);
postRouter.get("/posts", getPosts);
postRouter.post("/post/:id/like", likePost);
postRouter.post("/post/:id/comment", commentOnPost);

export default postRouter;