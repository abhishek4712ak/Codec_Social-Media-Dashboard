import User from "../models/user.model.js";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import Notification from "../models/notification.model.js";
import { io, usersSocketMap } from "../index.js";


// GET ALL USERS
export const getAllUsers = async (req, res) => {

    try {

        const users = await User.find()
            .select("-password");

        res.status(200).json({
            success: true,
            users,
        });

    } catch (error) {

        console.log(error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch users",
        });
    }
};




// GET USER PROFILE BY ID
export const getUserProfileById = async (req, res) => {

    try {

        const { id } = req.params;

        console.log("USER ID:", id);

        // Validate MongoDB ID
        if (!mongoose.Types.ObjectId.isValid(id)) {

            return res.status(400).json({
                success: false,
                message: "Invalid user ID",
            });
        }

        const user = await User.findById(id)
            .select("-password");

        if (!user) {

            return res.status(404).json({
                success: false,
                message: "User not found",
            });
        }

        res.status(200).json({
            success: true,
            user,
        });

    } catch (error) {

        console.log(error);

        res.status(500).json({
            success: false,
            message: "Server error",
        });
    }
};


// GET USER PROFILE
export const getUserProfile = async (req, res) => {

    try {

        // Get Authorization Header
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                success: false,
                message: "No token provided"
            });
        }

        // Extract token
        const token = authHeader.split(" ")[1];

        // Verify token
        const decoded = jwt.verify(token, "jwt_secret-key");

        // Find user
        const user = await User.findById(decoded.id).select("-password");

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        res.status(200).json({
            success: true,
            user
        });

    } catch (error) {

        console.log(error);

        res.status(500).json({
            success: false,
            message: "Invalid token"
        });
    }
};


// UPDATE USER PROFILE
export const updateUserProfile = async (req, res) => {

    try {

        // Get Authorization Header
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                success: false,
                message: "No token provided"
            });
        }

        // Extract token
        const token = authHeader.split(" ")[1];

        // Verify token
        const decoded = jwt.verify(token, "jwt_secret-key");

        // Find user
        let user = await User.findById(decoded.id);
        
        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }
        
        // Update fields
        const { name, username, email, Gender } = req.body;

        if (name) user.name = name;
        if (username) user.username = username;
        if (email) user.email = email;
        if (Gender) user.Gender = Gender
        // Save updated user
        await user.save();

        res.status(200).json({
            success: true,
            message: "Profile updated successfully",
            user: {
                name: user.name,
                username: user.username,
                email: user.email,
                Gender: user.Gender
            }
        });
        
    } catch (error) {

        console.log(error);

        res.status(500).json({
            success: false,
            message: "Invalid token"
        });
    }
};

//follow


export const followUser = async (req, res) => {

  try {

    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "No token provided",
      });
    }

    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, "jwt_secret-key");
    const currentUserId = decoded.id;

    const { id } = req.params;
    

    if (currentUserId.toString() === id) {
      return res.status(400).json({
        success: false,
        message: "You cannot follow yourself",
      });
    }

    const userToFollow = await User.findById(id);

    const currentUser = await User.findById(currentUserId);

    if (!userToFollow) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const isFollowing = currentUser.following.includes(id);

    if (isFollowing) {

      await User.findByIdAndUpdate(currentUserId, {
        $pull: { following: id },
      });

      await User.findByIdAndUpdate(id, {
        $pull: { followers: currentUserId },
      });

      return res.status(200).json({
        success: true,
        message: "User unfollowed",
      });
    }

    // FOLLOW USER

    await User.findByIdAndUpdate(currentUserId, {
      $push: { following: id },
    });

    await User.findByIdAndUpdate(id, {
      $push: { followers: currentUserId },
    });

    // CREATE NOTIFICATION

    const notification = await Notification.create({
      receiver: id,
      sender: currentUserId,
      type: "follow",
    });

    const populatedNotification = await notification.populate(
      "sender",
      "username profilePicture"
    );

    // SEND REALTIME NOTIFICATION

    const receiverSocketId = usersSocketMap[id];

    if (receiverSocketId) {

      io.to(receiverSocketId).emit(
        "newNotification",
        populatedNotification
      );
    }

    res.status(200).json({
      success: true,
      message: "User followed successfully",
    });

  } catch (error) {

    console.log(error);

    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};

// unfollow
export const unfollowUser = async (req, res) => {

    try {   
        // Get Authorization Header
        const authHeader = req.headers.authorization;   
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                success: false,
                message: "No token provided"
            });
        }
        
        // Extract token
        const token = authHeader.split(" ")[1];
        // Verify token
        const decoded = jwt.verify(token, "jwt_secret-key");
        // Find user
        const user = await User.findById(decoded.id);
        
        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        const userToUnfollow = await User.findById(req.params.id);
        
        if (!userToUnfollow) {
            return res.status(404).json({
                success: false,
                message: "User to unfollow not found"
            });
        }

        if (!user.following.includes(userToUnfollow._id)) {
            return res.status(400).json({
                success: false,
                message: "You are not following this user"
            });
        }

        user.following = user.following.filter(
            (id) => id.toString() !== userToUnfollow._id.toString()
        );
        userToUnfollow.followers = userToUnfollow.followers.filter(
            (id) => id.toString() !== user._id.toString()
        );

        await user.save();
        await userToUnfollow.save();

      
        
        

        res.status(200).json({
            success: true,
            message: `You have unfollowed ${userToUnfollow.username}`
        });

    } catch (error) {

        console.log(error);

        res.status(500).json({
            success: false,
            message: "Invalid token"
        });
    }
};

const followers = async (req, res) => {

    try {
        // Get Authorization Header
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                success: false,
                message: "No token provided"
            });
        }

        // Extract token
        const token = authHeader.split(" ")[1];

        // Verify token
        const decoded = jwt.verify(token, "jwt_secret-key");

        // Find user
        const user = await User.findById(decoded.id).populate("followers", "username");

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        res.status(200).json({
            success: true,
            followers: user.followers
        });

    } catch (error) {

        console.log(error);

        res.status(500).json({
            success: false,
            message: "Invalid token"
        });
    }
};


const following = async (req, res) => {

    try {
        // Get Authorization Header
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                success: false,
                message: "No token provided"
            });
        }

        // Extract token
        const token = authHeader.split(" ")[1];

        // Verify token
        const decoded = jwt.verify(token, "jwt_secret-key");

        // Find user
        const user = await User.findById(decoded.id).populate("following", "username");

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }   

        res.status(200).json({
            success: true,
            following: user.following,
            user
        });

    } catch (error) {

        console.log(error);

        res.status(500).json({
            success: false,
            message: "Invalid token"
        });
    }
};

export { followers, following };
