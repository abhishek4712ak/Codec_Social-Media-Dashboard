import Post from "../models/post.model.js";
import User from "../models/user.model.js";
import Notification from "../models/notification.model.js";
import jwt from "jsonwebtoken";
import cloudinary from "../config/cloudinary.js";
import fs from "fs";

// VERIFY TOKEN HELPER
const verifyToken = (req) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        throw new Error("Unauthorized");
    }

    const token = authHeader.split(" ")[1];

    return jwt.verify(token, "jwt_secret-key");
};
export const createPost = async (req, res) => {
    try {
        const decoded = verifyToken(req);
        const userId = decoded.id;
        // accept multipart/form-data file upload (multer) or image URL in body
        const content = req.body.content;

        // either a file was uploaded via multer (req.file) or client sent an image URL
        let imageUrl = "";

        if (req.file) {
            // upload temp file to Cloudinary
            const uploadResult = await cloudinary.uploader.upload(req.file.path, {
                folder: "socio-tech-posts",
            });
            imageUrl = uploadResult.secure_url;
            // remove temp file (best-effort)
            fs.unlink(req.file.path, () => {});
        } else if (req.body.image) {
            const uploadResult = await cloudinary.uploader.upload(req.body.image, {
                folder: "socio-tech-posts",
            });
            imageUrl = uploadResult.secure_url;
        }

        if (!content && !imageUrl) {
            return res.status(400).json({
                success: false,
                message: "Content or image is required",
            });
        }

        const newPost = new Post({
            content,
            image: imageUrl,
            user: userId,
        });

        const savedPost = await newPost.save();
        // populate user for response
        const populated = await savedPost.populate("user", "username profilePicture");

        console.log("Post Created:", populated);

        res.status(201).json({
            success: true,
            message: "Post created successfully",
            newPost: populated,
        });
    } catch (error) {
        console.log(error);

        res.status(500).json({
            success: false,
            message: error.message || "Server Error",
        });
    }
};

export const getPosts = async (req, res) => {
    try {
        const decoded = verifyToken(req);
        const userId = decoded.id;

        // load current user to get following list
        const currentUser = await User.findById(userId).select("following");
        const following = (currentUser && currentUser.following) || [];

        // include own posts + posts from followed users
        const usersToQuery = [...following.map((f) => f.toString()), userId];

        const posts = await Post.find({ user: { $in: usersToQuery } })
            .populate("user", "username profilePicture")
            .populate("likes", "username profilePicture")
            .populate({ path: "comments.user", select: "username profilePicture" })
            .sort({ createdAt: -1 });

        res.json({
            result: posts.length,
            posts,
        });
    }
    catch(error){
        console.log(`Error in post`,error);
        res.status(500).json({
            success: false,
            message: error.message || "Server Error",
        });

    }
}

export const likePost = async (req, res) => {
    try {
        const decoded = verifyToken(req);
        const userId = decoded.id;

        const { id } = req.params;

        const post = await Post.findById(id);

        if (!post) {
            return res.status(404).json({
                success: false,
                message: "Post not found",
            });
        }

        if (post.likes.includes(userId)) {
            // already liked, so unlike
            post.likes.pull(userId);
        } else {
            // like the post
            post.likes.push(userId);
        }

        await post.save();

        // return updated like info
        const likesCount = post.likes.length;
        const liked = post.likes.map((id) => id.toString()).includes(userId.toString());

        res.status(200).json({
            success: true,
            message: "Post like status updated",
            likesCount,
            liked,
        });
    } catch (error) {
        console.log(error);

        res.status(500).json({
            success: false,
            message: error.message || "Server Error",
        });
    }
};

export const commentOnPost = async (req, res) => {
    try {
        const decoded = verifyToken(req);
        const userId = decoded.id;

        const { id } = req.params;
        const { content } = req.body;

        if (!content) {
            return res.status(400).json({
                success: false,
                message: "Comment content is required",
            });
        }       
        const post = await Post.findById(id);

        if (!post) {
            return res.status(404).json({
                success: false,
                message: "Post not found",
            });
        }

        post.comments.push({ user: userId, content });

        await post.save();

        // populate the newly added comment's user
        await post.populate({ path: "comments.user", select: "username profilePicture" });

        const newComment = post.comments[post.comments.length - 1];

        res.status(200).json({
            success: true,
            message: "Comment added to post",
            comment: newComment,
            commentCount: post.comments.length,
        });
    } catch (error) {
        console.log(error);

        res.status(500).json({
            success: false,
            message: error.message || "Server Error",
        });
    }
};


