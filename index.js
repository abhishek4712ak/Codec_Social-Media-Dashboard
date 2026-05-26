import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import cors from "cors";
import cookieParser from "cookie-parser";
import bodyParser from "body-parser";
import connectDB from "./config/db.js";
import http from "http";
import { Server } from "socket.io";
import jwt from "jsonwebtoken";

dotenv.config();

import authRouter from "./routes/auth.route.js";
import userRouter from "./routes/user.route.js";
import notificationRouter from "./routes/notification.route.js";
import postRouter from "./routes/post.route.js";
import messageRouter from "./routes/message.route.js";
import uploadRouter from "./routes/upload.route.js";
import Message from "./models/message.model.js";
import User from "./models/user.model.js";

// Middleware

const app = express();

const corsOptions = {
  origin: 'http://localhost:3000',
  credentials: true,
};

app.use(cookieParser());
app.use(cors(corsOptions));
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

app.use("/api/auth", authRouter);
app.use("/api/user", userRouter);
app.use("/api/notification", notificationRouter);
app.use("/api", postRouter);
app.use("/api/message", messageRouter);
app.use("/api/upload", uploadRouter);

export let io;
export const usersSocketMap = {};

const normalizeId = (id) => {
  if (!id) return null;
  if (typeof id !== "string") return id;
  const trimmed = id.trim();
  if (!trimmed || trimmed === "undefined" || trimmed === "null") return null;
  return trimmed;
};

const startServer = async () => {
  await connectDB();

  const server = http.createServer(app);
  io = new Server(server, {
    cors: {
      origin: "*",
    },
  });

  const broadcastOnlineUsers = () => {
    io.emit("onlineUsers", Object.keys(usersSocketMap));
  };

  io.on("connection", (socket) => {
    console.log("User Connected", socket.id);

    let userId = normalizeId(socket.handshake.auth?.userId || socket.handshake.query.userId);
    const token = socket.handshake.auth?.token;
    if (token) {
      try {
        const decoded = jwt.verify(token, "jwt_secret-key");
        userId = normalizeId(decoded.id);
      } catch (err) {
        console.log("Socket auth token invalid:", err.message);
      }
    }


    if (userId) {
      usersSocketMap[userId] = socket.id;
      broadcastOnlineUsers();
    }

    socket.on("userOnline", (id) => {
      const normalizedOnlineId = normalizeId(id);
      if (normalizedOnlineId) {
        userId = normalizedOnlineId;
        usersSocketMap[userId] = socket.id;
        broadcastOnlineUsers();
      }
    });

    // Handle real-time messaging
    socket.on("sendMessage", async (data) => {
      try {
        const { receiverId, text = "", image = "" } = data;
        const trimmedText = String(text).trim();
        const normalizedReceiverId = normalizeId(receiverId);

        if (!userId) {
          return socket.emit("messageError", { error: "Unauthorized" });
        }
        if (!normalizedReceiverId) {
          return socket.emit("messageError", { error: "Receiver ID is required" });
        }
        if (!trimmedText && !image) {
          return socket.emit("messageError", { error: "Message text or image is required" });
        }
        if (!mongoose.isValidObjectId(normalizedReceiverId)) {
          return socket.emit("messageError", { error: "Invalid receiver ID" });
        }

        const receiverExists = await User.exists({ _id: normalizedReceiverId });
        if (!receiverExists) {
          return socket.emit("messageError", { error: "Receiver not found" });
        }

        const newMessage = new Message({
          sender: userId,
          receiver: normalizedReceiverId,
          text: trimmedText,
          image: image || "",
        });

        const savedMessage = await newMessage.save();
        await savedMessage.populate("sender", "username profilePicture");
        await savedMessage.populate("receiver", "username profilePicture");

        const messageData = {
          _id: savedMessage._id,
          sender: savedMessage.sender,
          receiver: savedMessage.receiver,
          text: savedMessage.text,
          image: savedMessage.image,
          isRead: savedMessage.isRead,
          createdAt: savedMessage.createdAt,
        };

        const receiverSocketId = usersSocketMap[normalizedReceiverId];
        if (receiverSocketId) {
          io.to(receiverSocketId).emit("receiveMessage", messageData);
        }

        socket.emit("messageSent", { success: true, message: messageData });
      } catch (error) {
        console.log("Error handling sendMessage:", error);
        socket.emit("messageError", { error: error.message });
      }
    });

    socket.on("disconnect", () => {
      console.log("User Disconnected", socket.id);
      if (userId) {
        delete usersSocketMap[userId];
        broadcastOnlineUsers();
      }
    });
  });

  const PORT = 8080;
  server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
};

startServer();
