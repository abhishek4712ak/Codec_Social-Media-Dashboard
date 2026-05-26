import express from "express";
import { getUserProfile, updateUserProfile, followUser, unfollowUser, followers, following, getAllUsers, getUserProfileById, } from "../controllers/user.controller.js";


const userRouter = express.Router();



// GET ALL USERS
userRouter.get("/all", getAllUsers);


// GET SINGLE USER
userRouter.get("/profile/:id", getUserProfileById);


// Get user profile
userRouter.get("/profile", getUserProfile);
userRouter.put("/update-profile", updateUserProfile);

// Follow and unfollow users
userRouter.post("/follow/:id", followUser);
userRouter.post("/unfollow/:id", unfollowUser);

// Get followers and following lists
userRouter.get("/followers", followers);
userRouter.get("/following", following);


export default userRouter;