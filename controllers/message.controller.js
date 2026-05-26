import Message from "../models/message.model.js";
import User from "../models/user.model.js";
import jwt from "jsonwebtoken";

const verifyToken = (req) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        throw new Error("Unauthorized");
    }
    const token = authHeader.split(" ")[1];
    return jwt.verify(token, "jwt_secret-key");
};

const normalizeId = (id) => {
    if (!id) return null;
    if (typeof id !== "string") return id;
    const trimmed = id.trim();
    if (!trimmed || trimmed === "undefined" || trimmed === "null") return null;
    return trimmed;
};

const getUserIdFromToken = (decoded) => {
    if (!decoded) return null;
    return normalizeId(decoded.id || decoded._id || null);
};

// Send a message (also called by socket event, so accepts both req/res and direct args)
export const sendMessage = async (req, res) => {
    try {
        const decoded = verifyToken(req);
        const senderId = getUserIdFromToken(decoded);

        if (!senderId) {
            return res.status(401).json({ success: false, message: "Unauthorized" });
        }

        const { receiverId, text = "", image = "" } = req.body;
        const trimmedText = String(text).trim();
        const normalizedReceiverId = normalizeId(receiverId);

        if (!normalizedReceiverId || (!trimmedText && !image)) {
            return res.status(400).json({
                success: false,
                message: "Receiver ID and message text or image are required",
            });
        }

        const receiver = await User.findById(normalizedReceiverId);
        if (!receiver) {
            return res.status(404).json({
                success: false,
                message: "Receiver not found",
            });
        }

        const newMessage = new Message({
            sender: senderId,
            receiver: normalizedReceiverId,
            text: trimmedText,
            image: image || "",
        });

        const savedMessage = await newMessage.save();

        // Populate sender and receiver for response
        await savedMessage.populate("sender", "username profilePicture");


        res.status(201).json({
            success: true,
            message: "Message sent successfully",
            data: savedMessage,
        });
    } catch (error) {
        console.log(error);
        res.status(500).json({
            success: false,
            message: error.message || "Server Error",
        });
    }
};

// Get all conversations for a user (distinct other users they've messaged)
export const getConversations = async (req, res) => {
    try {
        const decoded = verifyToken(req);
        const userId = normalizeId(getUserIdFromToken(decoded));

        if (!userId) {
            return res.status(401).json({ success: false, message: "Unauthorized" });
        }

        // Get all unique conversations (either sent to or received from)
        const messages = await Message.find({
            $or: [{ sender: userId }, { receiver: userId }],
        })
            .populate("sender", "username profilePicture")
            .populate("receiver", "username profilePicture")
            .sort({ createdAt: -1 });

        // Group by conversation partner
        const conversationMap = {};
        messages.forEach((msg) => {
            const otherUser = msg.sender._id.equals(userId) ? msg.receiver : msg.sender;
            const key = otherUser._id.toString();

            if (!conversationMap[key]) {
                conversationMap[key] = {
                    user: otherUser,
                    lastMessage: msg.text,
                    lastMessageTime: msg.createdAt,
                    unreadCount: 0,
                };
            }

            // Count unread messages from this user to current user
            if (msg.receiver._id.equals(userId) && !msg.isRead) {
                conversationMap[key].unreadCount += 1;
            }
        });

        const conversations = Object.values(conversationMap).sort(
            (a, b) => new Date(b.lastMessageTime) - new Date(a.lastMessageTime)
        );

        res.json({
            success: true,
            conversations,
        });
    } catch (error) {
        console.log(error);
        res.status(500).json({
            success: false,
            message: error.message || "Server Error",
        });
    }
};

// Get messages between current user and another user
export const getMessages = async (req, res) => {
    try {
        const decoded = verifyToken(req);
        const userId = normalizeId(getUserIdFromToken(decoded));

        if (!userId) {
            return res.status(401).json({ success: false, message: "Unauthorized" });
        }

        const otherUserId = normalizeId(req.params.otherUserId);
        if (!otherUserId) {
            return res.status(400).json({ success: false, message: "Other user ID is required" });
        }

        const messages = await Message.find({
            $or: [
                { sender: userId, receiver: otherUserId },
                { sender: otherUserId, receiver: userId },
            ],
        })
            .populate("sender", "username profilePicture")
            .populate("receiver", "username profilePicture")
            .sort({ createdAt: 1 });

        // Mark messages as read
        await Message.updateMany(
            { receiver: userId, sender: otherUserId, isRead: false },
            { isRead: true }
        );

        res.json({
            success: true,
            messages,
        });
    } catch (error) {
        console.log(error);
        res.status(500).json({
            success: false,
            message: error.message || "Server Error",
        });
    }
};

// Mark all messages from a user as read
export const markMessagesAsRead = async (req, res) => {
    try {
        const decoded = verifyToken(req);
        const userId = normalizeId(getUserIdFromToken(decoded));

        if (!userId) {
            return res.status(401).json({ success: false, message: "Unauthorized" });
        }

        const otherUserId = normalizeId(req.params.otherUserId);
        if (!otherUserId) {
            return res.status(400).json({ success: false, message: "Other user ID is required" });
        }

        await Message.updateMany(
            { receiver: userId, sender: otherUserId, isRead: false },
            { isRead: true }
        );

        res.json({
            success: true,
            message: "Messages marked as read",
        });
    } catch (error) {
        console.log(error);
        res.status(500).json({
            success: false,
            message: error.message || "Server Error",
        });
    }
};
