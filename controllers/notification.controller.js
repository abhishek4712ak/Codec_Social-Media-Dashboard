import Notification from "../models/notification.model.js";
import jwt from "jsonwebtoken";

// VERIFY TOKEN HELPER
const verifyToken = (req) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        throw new Error("Unauthorized");
    }

    const token = authHeader.split(" ")[1];

    return jwt.verify(token, "jwt_secret-key");
};

// GET NOTIFICATIONS
export const getNotifications = async (req, res) => {
    try {
        const decoded = verifyToken(req);
        const userId = decoded.id;

        const notifications = await Notification.find({
            receiver: userId,
        })
            .populate("sender", "username profilePicture")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            notifications,
        });
    } catch (error) {
        console.log(error);

        res.status(500).json({
            success: false,
            message: error.message || "Server Error",
        });
    }
};

// MARK SINGLE AS READ
export const markNotificationsAsRead = async (req, res) => {
    try {
        const decoded = verifyToken(req);
        const userId = decoded.id;

        const { id } = req.params;

        const notification = await Notification.findOne({
            _id: id,
            receiver: userId,
        });

        if (!notification) {
            return res.status(404).json({
                success: false,
                message: "Notification not found",
            });
        }

        notification.isRead = true;

        await notification.save();

        res.status(200).json({
            success: true,
            message: "Notification marked as read",
        });
    } catch (error) {
        console.log(error);

        res.status(500).json({
            success: false,
            message: error.message || "Server Error",
        });
    }
};

// MARK ALL AS READ
export const markAllNotificationsAsRead = async (req, res) => {
    try {
        const decoded = verifyToken(req);
        const userId = decoded.id;

        const result = await Notification.updateMany(
            {
                receiver: userId,
                isRead: false,
            },
            {
                $set: {
                    isRead: true,
                },
            }
        );

        res.status(200).json({
            success: true,
            message: "All notifications marked as read",
            modifiedCount: result.modifiedCount,
        });
    } catch (error) {
        console.log(error);

        res.status(500).json({
            success: false,
            message: error.message || "Server Error",
        });
    }
};